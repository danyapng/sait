// ПЗ-6. Две независимые группы читают один журнал заказов.
const assert = require('node:assert/strict')
const journal = []
const dead = []
const stock = new Map([[2, 12]])
const notices = []

function group(name, apply) {
  const seen = new Set()
  let offset = 0
  return function consume() {
    while (offset < journal.length) {
      const event = journal[offset]
      if (!seen.has(event.id)) {
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            if (event.version !== 1 || event.type !== 'OrderCreated' ||
                !Number.isSafeInteger(event.quantity) || event.quantity < 1)
              throw new TypeError('Неверный формат события')
            apply(event)
            seen.add(event.id)
            break
          } catch (error) {
            if (error instanceof TypeError || attempt === 3) {
              dead.push({name, offset, event, reason: error.message})
              break
            }
          }
        }
      }
      offset++
    }
    return offset
  }
}

const warehouse = group('warehouse', e => {
  const available = stock.get(e.productId) || 0
  if (available < e.quantity) throw new Error('Недостаточный остаток')
  stock.set(e.productId, available - e.quantity)
})
let online = false
let attempts = 0
const mail = group('mail', e => {
  attempts++
  if (!online) {
    online = true
    throw new Error('Временный отказ почты')
  }
  notices.push('Получен заказ ' + e.orderId)
})

const order = {type:'OrderCreated', version:1, id:'evt-71', orderId:71,
               productId:2, customerId:1, quantity:5}
journal.push(order, {...order}, {...order, id:'evt-72', orderId:72, quantity:-1})
assert.equal(warehouse(), 3)
assert.equal(stock.get(2), 7)
assert.equal(notices.length, 0)
assert.equal(mail(), 3)
assert.equal(mail(), 3)
assert.equal(attempts, 2)
assert.deepEqual(notices, ['Получен заказ 71'])
assert.deepEqual(dead.map(d => d.name), ['warehouse','mail'])
console.log(JSON.stringify({remaining:stock.get(2), notices, attempts, dead}, null, 2))
