import { Item } from '../models/index.js';
import { wrap } from '../utils/wrap.js';

export const getMenu = wrap(() => Item.find().sort('category name'));
