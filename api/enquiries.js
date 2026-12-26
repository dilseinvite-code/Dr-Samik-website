import * as blob from '@vercel/blob';
import {createEnquiryHandler} from '../deployment/site-service.mjs';
import {consultationStore} from '../deployment/d1-consultation-store.mjs';
export default {fetch:createEnquiryHandler(consultationStore(blob))};
