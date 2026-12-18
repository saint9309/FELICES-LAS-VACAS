const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')
const { randomUUID } = require('node:crypto')

const source = readFileSync(require.resolve('../controllers/itemsController'), 'utf8')

async function buy(env, { deliveryError, stockError } = {}) {
    const updates = []
    const replies = []
    const transports = []
    const messages = []
    const modules = {
        '../models/itemModel': {
            async findOne({ _id }) { return { _id, stock: 5 } },
            async updateOne({ _id }, { stock }) {
                if (stockError) throw stockError
                updates.push({ _id, stock })
            }
        },
        nodemailer: {
            createTransport(options) {
                transports.push(options)
                return {
                    async sendMail(message, callback) {
                        messages.push(message)
                        if (callback) return callback(deliveryError)
                        if (deliveryError) throw deliveryError
                    }
                }
            }
        }
    }

    // El controlador solo ve el entorno y las dependencias de esta prueba.
    const controller = {}
    vm.runInNewContext(source, {
        module: controller,
        process: { env },
        require(name) {
            if (!Object.hasOwn(modules, name)) throw new Error('Dependencia inesperada')
            return modules[name]
        }
    })
    await controller.exports.confirmBuy({
        user: { mail: 'cliente' },
        body: [{ product: { _id: 'producto' }, quantity: 2 }]
    }, {
        json(body) { replies.push({ ...body }) },
        send(body) { replies.push(body) }
    })
    assert.equal(replies.length, 1)
    if (stockError) {
        assert.equal(replies[0].success, false)
    } else {
        assert.deepEqual(updates, [{ _id: 'producto', stock: 3 }])
        assert.deepEqual(replies[0], { success: true, response: 'compra confirmada' })
    }
    return { transports, messages }
}

const env = { MAIL_USER: 'cuenta', MAIL_PASS: randomUUID() }

test('sin configuración completa, confirma la compra sin iniciar SMTP', async () => {
    const incomplete = [
        {},
        { MAIL_USER: env.MAIL_USER },
        { MAIL_PASS: env.MAIL_PASS },
        { ...env, MAIL_USER: ' ' },
        { ...env, MAIL_PASS: '' },
        { ...env, MAIL_PASS: '  ' }
    ]
    for (const partial of incomplete) {
        const { transports, messages } = await buy(partial)
        assert.equal(transports.length, 0)
        assert.equal(messages.length, 0)
    }
})

test('envía al comprador con la cuenta, el remitente y el contacto configurados', async () => {
    const config = { ...env, MAIL_FROM: 'tienda', MAIL_CONTACT: 'consultas' }
    const { transports, messages } = await buy(config)
    assert.equal(transports.length, 1)
    const { auth, secure } = transports[0]
    assert.ok(secure && auth.user === env.MAIL_USER && auth.pass === env.MAIL_PASS)
    assert.equal(messages.length, 1)
    const [message] = messages
    assert.ok(message.to === 'cliente')
    assert.ok(message.from === 'Felices Las Vacas <tienda>')
    assert.ok(message.sender === message.from)
    assert.ok(message.html.includes('mailto:consultas'))
})

test('sin alias, usa la cuenta como remitente y contacto', async () => {
    const { messages } = await buy(env)
    const [message] = messages
    assert.ok(message.from === 'Felices Las Vacas <cuenta>')
    assert.ok(message.sender === message.from)
    assert.ok(message.html.includes('mailto:cuenta'))
})

test('un error de envío no cambia la compra ni genera otra respuesta', async () => {
    const { messages } = await buy(env, { deliveryError: new Error('SMTP no disponible') })
    assert.equal(messages.length, 1)
})

test('si falla la actualización del stock, no envía la confirmación', async () => {
    const { messages } = await buy(env, { stockError: new Error('Stock no disponible') })
    assert.equal(messages.length, 0)
})
