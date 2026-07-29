"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogController = void 0;
const StorageAdapter_1 = require("../services/StorageAdapter");
class LogController {
    static async getLogs(req, res) {
        try {
            const type = (req.params.type || req.query.type || 'email').toString().toLowerCase();
            let collectionName = 'emailLogs';
            if (type === 'sms')
                collectionName = 'smsLogs';
            if (type === 'whatsapp')
                collectionName = 'whatsappLogs';
            const logs = await StorageAdapter_1.StorageAdapter.getCollection(collectionName);
            return res.json(logs);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async deleteLog(req, res) {
        try {
            const { id } = req.params;
            const type = (req.query.type || 'email').toString().toLowerCase();
            let collectionName = 'emailLogs';
            if (type === 'sms')
                collectionName = 'smsLogs';
            if (type === 'whatsapp')
                collectionName = 'whatsappLogs';
            const success = await StorageAdapter_1.StorageAdapter.deleteItem(collectionName, id);
            if (!success)
                return res.status(404).json({ error: 'Log entry not found' });
            return res.json({ message: 'Log deleted' });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async clearAllLogs(req, res) {
        try {
            const type = (req.query.type || 'email').toString().toLowerCase();
            let collectionName = 'emailLogs';
            if (type === 'sms')
                collectionName = 'smsLogs';
            if (type === 'whatsapp')
                collectionName = 'whatsappLogs';
            await StorageAdapter_1.StorageAdapter.saveCollection(collectionName, []);
            return res.json({ message: `All ${type} logs cleared` });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
}
exports.LogController = LogController;
