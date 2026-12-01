import * as blob from '@vercel/blob';
import {createEnquiryHandler} from '../deployment/site-service.mjs';
export default {fetch:createEnquiryHandler(blob)};
