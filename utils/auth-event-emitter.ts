import { EventEmitter } from "eventemitter3";

// EventEmitter does not have a default export, so we export an instance
const authEventEmitter = new EventEmitter();

export default authEventEmitter;
