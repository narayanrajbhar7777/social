"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactController = void 0;
const uuid_1 = require("uuid");
const xlsx_1 = __importDefault(require("xlsx"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const StorageAdapter_1 = require("../services/StorageAdapter");
class ContactController {
    static async getAll(req, res) {
        try {
            const contacts = await StorageAdapter_1.StorageAdapter.getCollection('contacts');
            return res.json(contacts);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async create(req, res) {
        try {
            const { name, email, mobileNumber, countryCode, group, status, remarks } = req.body;
            if (!name || !email || !mobileNumber) {
                return res.status(400).json({ error: 'Name, email, and mobile number are required' });
            }
            const newContact = {
                id: `cnt_${(0, uuid_1.v4)().substring(0, 8)}`,
                name,
                email,
                mobileNumber,
                countryCode: countryCode || '+1',
                group: group || 'General',
                status: status || 'Active',
                remarks: remarks || '',
                createdAt: new Date().toISOString()
            };
            const saved = await StorageAdapter_1.StorageAdapter.addItem('contacts', newContact);
            return res.status(201).json(saved);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async update(req, res) {
        try {
            const { id } = req.params;
            const updated = await StorageAdapter_1.StorageAdapter.updateItem('contacts', id, req.body);
            if (!updated)
                return res.status(404).json({ error: 'Contact not found' });
            return res.json(updated);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const success = await StorageAdapter_1.StorageAdapter.deleteItem('contacts', id);
            if (!success)
                return res.status(404).json({ error: 'Contact not found' });
            return res.json({ message: 'Contact deleted successfully' });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async bulkDelete(req, res) {
        try {
            const { ids } = req.body;
            if (!Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({ error: 'Array of contact IDs is required' });
            }
            await StorageAdapter_1.StorageAdapter.bulkDelete('contacts', ids);
            return res.json({ message: `Successfully deleted ${ids.length} contacts` });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async importFile(req, res) {
        try {
            if (!req.file)
                return res.status(400).json({ error: 'No file uploaded' });
            const filePath = req.file.path;
            const ext = req.file.originalname.toLowerCase();
            const newContacts = [];
            if (ext.endsWith('.xlsx') || ext.endsWith('.xls')) {
                const workbook = xlsx_1.default.readFile(filePath);
                const sheetName = workbook.SheetNames[0];
                const rows = xlsx_1.default.utils.sheet_to_json(workbook.Sheets[sheetName]);
                rows.forEach((row) => {
                    if (row.Name || row.name || row.Email || row.email) {
                        newContacts.push({
                            id: `cnt_${(0, uuid_1.v4)().substring(0, 8)}`,
                            name: row.Name || row.name || 'Unnamed',
                            email: row.Email || row.email || 'noemail@example.com',
                            mobileNumber: String(row.Mobile || row.mobile || row.phone || row['Mobile Number'] || '0000000000'),
                            countryCode: row.CountryCode || row['Country Code'] || '+1',
                            group: row.Group || row.group || 'Imported',
                            status: 'Active',
                            remarks: row.Remarks || row.remarks || 'Imported via Excel',
                            createdAt: new Date().toISOString()
                        });
                    }
                });
            }
            else {
                // Parse CSV
                const fileContent = await fs_extra_1.default.readFile(filePath, 'utf-8');
                const lines = fileContent.split('\n');
                const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
                lines.slice(1).forEach(line => {
                    const parts = line.split(',').map(p => p.trim());
                    if (parts.length >= 2 && parts[0]) {
                        newContacts.push({
                            id: `cnt_${(0, uuid_1.v4)().substring(0, 8)}`,
                            name: parts[0],
                            email: parts[1] || '',
                            mobileNumber: parts[2] || '0000000000',
                            countryCode: parts[3] || '+1',
                            group: parts[4] || 'Imported',
                            status: 'Active',
                            remarks: 'Imported via CSV',
                            createdAt: new Date().toISOString()
                        });
                    }
                });
            }
            await fs_extra_1.default.remove(filePath); // Clean up uploaded file
            const existing = await StorageAdapter_1.StorageAdapter.getCollection('contacts');
            const updated = [...newContacts, ...existing];
            await StorageAdapter_1.StorageAdapter.saveCollection('contacts', updated);
            return res.json({ message: `Successfully imported ${newContacts.length} contacts`, count: newContacts.length });
        }
        catch (error) {
            console.error('Import error:', error);
            return res.status(500).json({ error: error.message || 'Failed to import contacts file' });
        }
    }
}
exports.ContactController = ContactController;
