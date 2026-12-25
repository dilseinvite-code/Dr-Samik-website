import * as blob from '@vercel/blob';
import {createPaymentHandler} from '../deployment/payment-service.mjs';
export default {fetch:createPaymentHandler(blob)};
