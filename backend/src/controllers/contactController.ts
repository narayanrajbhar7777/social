import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import xlsx from 'xlsx';
import csvParser from 'csv-parser';
import fs from 'fs-extra';
import { StorageAdapter } from '../services/StorageAdapter';
import { Contact } from '../types';

export class ContactController {
  public static async getAll(req: Request, res: Response) {
    try {
      const contacts = await StorageAdapter.getCollection<Contact>('contacts');
      return res.json(contacts);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async create(req: Request, res: Response) {
    try {
      const { name, email, mobileNumber, countryCode, group, status, remarks } = req.body;
      if (!name || !email || !mobileNumber) {
        return res.status(400).json({ error: 'Name, email, and mobile number are required' });
      }

      const newContact: Contact = {
        id: `cnt_${uuidv4().substring(0, 8)}`,
        name,
        email,
        mobileNumber,
        countryCode: countryCode || '+1',
        group: group || 'General',
        status: status || 'Active',
        remarks: remarks || '',
        createdAt: new Date().toISOString()
      };

      const saved = await StorageAdapter.addItem<Contact>('contacts', newContact);
      return res.status(201).json(saved);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updated = await StorageAdapter.updateItem<Contact>('contacts', id, req.body);
      if (!updated) return res.status(404).json({ error: 'Contact not found' });
      return res.json(updated);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await StorageAdapter.deleteItem<Contact>('contacts', id);
      if (!success) return res.status(404).json({ error: 'Contact not found' });
      return res.json({ message: 'Contact deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async bulkDelete(req: Request, res: Response) {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'Array of contact IDs is required' });
      }
      await StorageAdapter.bulkDelete<Contact>('contacts', ids);
      return res.json({ message: `Successfully deleted ${ids.length} contacts` });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async importFile(req: Request, res: Response) {
    try {
      if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
      const filePath = req.file.path;
      const ext = req.file.originalname.toLowerCase();

      const newContacts: Contact[] = [];

      if (ext.endsWith('.xlsx') || ext.endsWith('.xls')) {
        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const rows: any[] = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        rows.forEach((row: any) => {
          if (row.Name || row.name || row.Email || row.email) {
            newContacts.push({
              id: `cnt_${uuidv4().substring(0, 8)}`,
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
      } else {
        // Parse CSV
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const lines = fileContent.split('\n');
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

        lines.slice(1).forEach(line => {
          const parts = line.split(',').map(p => p.trim());
          if (parts.length >= 2 && parts[0]) {
            newContacts.push({
              id: `cnt_${uuidv4().substring(0, 8)}`,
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

      await fs.remove(filePath); // Clean up uploaded file

      const existing = await StorageAdapter.getCollection<Contact>('contacts');
      const updated = [...newContacts, ...existing];
      await StorageAdapter.saveCollection('contacts', updated);

      return res.json({ message: `Successfully imported ${newContacts.length} contacts`, count: newContacts.length });
    } catch (error: any) {
      console.error('Import error:', error);
      return res.status(500).json({ error: error.message || 'Failed to import contacts file' });
    }
  }
}
