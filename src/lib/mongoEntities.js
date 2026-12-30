import { base44 } from '@/api/base44Client';

// Frontend abstraction that mirrors the Base44 entity SDK shape but routes
// every call to the `mongoData` backend function, which reads/writes the
// external MongoDB. Pages keep using the same method names (list, filter,
// get, create, bulkCreate, update, delete, ...) — only the object they call
// changed from `base44.entities.X` to `mongoEntities.X`.

async function call(payload) {
  const res = await base44.functions.invoke('mongoData', payload);
  return res?.data ?? res;
}

function makeEntity(name) {
  return {
    list: (sort, limit, skip) => call({ entity: name, op: 'list', sort, limit, skip }),
    filter: (query, sort, limit) => call({ entity: name, op: 'filter', query, sort, limit }),
    get: (id) => call({ entity: name, op: 'get', id }),
    create: (data) => call({ entity: name, op: 'create', data }),
    bulkCreate: (records) => call({ entity: name, op: 'bulkCreate', records }),
    update: (id, data) => call({ entity: name, op: 'update', id, data }),
    updateMany: (query, update) => call({ entity: name, op: 'updateMany', query, update }),
    delete: (id) => call({ entity: name, op: 'delete', id }),
    deleteMany: (query) => call({ entity: name, op: 'deleteMany', query }),
  };
}

export const mongoEntities = {
  Item: makeEntity('Item'),
  IssueTransaction: makeEntity('IssueTransaction'),
  ReceiptTransaction: makeEntity('ReceiptTransaction'),
  TransferTransaction: makeEntity('TransferTransaction'),
  StockTake: makeEntity('StockTake'),
};