import { wrap } from '../utils/wrap.js';

// One factory builds list/add/edit/delete for any simple model
export const crud = Model => ({
  list: wrap(() => Model.find().sort('-createdAt')),
  add: wrap(req => Model.create(req.body)),
  edit: wrap(req => Model.findByIdAndUpdate(req.params.id, req.body, { runValidators: true })),
  remove: wrap(req => Model.findByIdAndDelete(req.params.id)),
});
