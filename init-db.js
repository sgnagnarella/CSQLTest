require('dotenv').config({ path: '.env.local' });
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function initDb() {
    const config = {
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '5432'),
        ssl: process.env.DB_HOST !== 'localhost' ? { rejectUnauthorized: false } : false
    };

    // 1. Create the database
    const postgresClient = new Client({
        ...config,
        database: 'postgres', // Connect to default to create new one
    });

    try {
        await postgresClient.connect();
        console.log('Connected to default postgres database at', config.host);

        try {
            await postgresClient.query('CREATE DATABASE task_tracker');
            console.log('Database task_tracker created');
        } catch (err) {
            if (err.code === '42P04') {
                console.log('Database task_tracker already exists');
            } else {
                console.error('Error creating task_tracker database:', err.message);
                // We continue because maybe the user manually created it
            }
        }
    } catch (err) {
        console.error('Error connecting to postgres database:', err.message);
        return;
    } finally {
        await postgresClient.end();
    }

    // 2. Apply Schema
    const trackerClient = new Client({
        ...config,
        database: 'task_tracker',
    });

    try {
        await trackerClient.connect();
        console.log('Connected to task_tracker database');

        const schemaSql = fs.readFileSync(path.join(__dirname, 'src/lib/schema.sql'), 'utf8');
        await trackerClient.query(schemaSql);
        console.log('Schema applied successfully');
    } catch (err) {
        console.error('Error applying schema:', err.message);
    } finally {
        await trackerClient.end();
    }
}

initDb();
