import {sessionHandler} from '../deployment/admin-session.mjs';
export default {fetch:request=>sessionHandler(request)};
