import * as blob from '@vercel/blob';
import {createPaymentHandler} from '../deployment/payment-service.mjs';
import {consultationStore} from '../deployment/d1-consultation-store.mjs';
export default {fetch:createPaymentHandler(consultationStore(blob))};
