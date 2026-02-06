const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function initDb() {
    // Connection to default 'postgres' database to create the new one
    const client = new Client({
        user: process.env.USER || 'postgres',
        host: 'localhost',
        database: 'postgres',
        port: 5432,
    });

    try {
        await client.connect();
        console.log('Connected to postgres database');

        try {
            await client.query('CREATE DATABASE task_tracker');
            console.log('Database task_tracker created');
        } catch (err) {
            if (err.code === '42P04') {
                console.log('Database task_tracker already exists');
            } else {
                throw err;
            }
        }
    } catch (err) {
        console.error('Error creating database:', err);
    } finally {
        await client.end();
    }

    // Connection to the new 'task_tracker' database to apply schema
    const trackerClient = new Client({
        user: process.env.USER || 'postgres',
        host: 'localhost',
        database: 'task_tracker',
        port: 5432,
    });

    try {
        await trackerClient.connect();
        console.log('Connected to task_tracker database');

        const schemaSql = fs.readFileSync(path.join(__dirname, 'src/lib/schema.sql'), 'utf8');
        await trackerClient.query(schemaSql);
        console.log('Schema applied successfully');
    } catch (err) {
        console.error('Error applying schema:', err);
    } finally {
        await trackerClient.end();
    }
}

initDb();
