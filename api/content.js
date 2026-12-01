import * as blob from '@vercel/blob';
import {createContentHandler} from '../deployment/site-service.mjs';
export default {fetch:createContentHandler(blob)};
