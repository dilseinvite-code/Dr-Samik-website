import * as blob from '@vercel/blob';
import {createMediaHandler} from '../deployment/media-service.mjs';
export default {fetch:createMediaHandler(blob)};
