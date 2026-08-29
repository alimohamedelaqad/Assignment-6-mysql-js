/*
  Assignment 5 - Retail Store Database
  Node.js + MySQL (mysql2)

 */

require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'retail_store';

async function main() {

  const rootConn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 3306,
    multipleStatements: true
  });

  await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
  await rootConn.end();

  // Now connect to the actual database for everything else
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: DB_NAME,
    port: process.env.DB_PORT || 3306,
    multipleStatements: true
  });

  try {

    // TASK 1: Create the required tables
    console.log('\n--- Task 1: Create tables ---');

    // Drop in reverse FK order first, so the script can be re-run cleanly
    await db.query(`DROP TABLE IF EXISTS Sales;`);
    await db.query(`DROP TABLE IF EXISTS Products;`);
    await db.query(`DROP TABLE IF EXISTS Suppliers;`);

    await db.query(`
      CREATE TABLE Suppliers (
        SupplierID INT PRIMARY KEY AUTO_INCREMENT,
        SupplierName VARCHAR(255) NOT NULL,
        ContactNumber VARCHAR(255)
      );
    `);

    await db.query(`
      CREATE TABLE Products (
        ProductID INT PRIMARY KEY AUTO_INCREMENT,
        ProductName VARCHAR(255),
        Price DECIMAL(10,2),
        StockQuantity INT,
        SupplierID INT,
        FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
      );
    `);

    await db.query(`
      CREATE TABLE Sales (
        SaleID INT PRIMARY KEY AUTO_INCREMENT,
        ProductID INT,
        QuantitySold INT,
        SaleDate DATE,
        FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
      );
    `);
    console.log('Tables created: Suppliers, Products, Sales');

    // TASK 2: Add a column "Category" to the Products table
    console.log('\n--- Task 2: Add Category column ---');
    await db.query(`ALTER TABLE Products ADD COLUMN Category VARCHAR(255);`);
    console.log('Category column added.');

    // TASK 3: Remove the "Category" column from Products
    console.log('\n--- Task 3: Drop Category column ---');
    await db.query(`ALTER TABLE Products DROP COLUMN Category;`);
    console.log('Category column removed.');

    // TASK 4: Change "ContactNumber" column in Suppliers to VARCHAR(15)
    console.log('\n--- Task 4: Alter ContactNumber to VARCHAR(15) ---');
    await db.query(`ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15);`);
    console.log('ContactNumber changed to VARCHAR(15).');

    
    // TASK 5: Add a NOT NULL constraint to ProductName
    console.log('\n--- Task 5: NOT NULL on ProductName ---');
    await db.query(`ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(255) NOT NULL;`);
    console.log('NOT NULL constraint added to ProductName.');

    
    // TASK 6: Basic Inserts
    
    console.log('\n--- Task 6: Inserts ---');

    // 6a. Add supplier 'FreshFoods'
    const [supplierResult] = await db.query(
      `INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?);`,
      ['FreshFoods', '01001234567']
    );
    const freshFoodsId = supplierResult.insertId;
    console.log(`FreshFoods supplier inserted with SupplierID = ${freshFoodsId}`);

    // 6b. Insert Milk, Bread, Eggs - all supplied by FreshFoods
    const [milkResult] = await db.query(
      `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?);`,
      ['Milk', 15.00, 50, freshFoodsId]
    );
    await db.query(
      `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?);`,
      ['Bread', 10.00, 30, freshFoodsId]
    );
    await db.query(
      `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?);`,
      ['Eggs', 20.00, 40, freshFoodsId]
    );
    console.log('Products inserted: Milk, Bread, Eggs');

    // 6c. Add a sale of 2 units of Milk on 2025-05-20
    const milkId = milkResult.insertId;
    await db.query(
      `INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?);`,
      [milkId, 2, '2025-05-20']
    );
    console.log('Sale recorded: 2 units of Milk on 2025-05-20');


    // TASK 7: Update the price of 'Bread' to 25.00

    console.log('\n--- Task 7: Update Bread price ---');
    await db.query(`UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread';`);
    console.log('Bread price updated to 25.00');


    // TASK 8: Delete the product 'Eggs'

    console.log('\n--- Task 8: Delete Eggs ---');
    await db.query(`DELETE FROM Products WHERE ProductName = 'Eggs';`);
    console.log('Eggs deleted.');


    // TASK 9: Total quantity sold for each product

    console.log('\n--- Task 9: Total quantity sold per product ---');
    const [totalSoldRows] = await db.query(`
      SELECT p.ProductName, SUM(s.QuantitySold) AS TotalQuantitySold
      FROM Products p
      JOIN Sales s ON p.ProductID = s.ProductID
      GROUP BY p.ProductName;
    `);
    console.table(totalSoldRows);


    // TASK 10: Product with the highest stock

    console.log('\n--- Task 10: Product with highest stock ---');
    const [highestStockRows] = await db.query(`
      SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1;
    `);
    console.table(highestStockRows);


    // TASK 11: Suppliers with names starting with 'F'

    console.log("\n--- Task 11: Suppliers starting with 'F' ---");
    const [suppliersF] = await db.query(`
      SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%';
    `);
    console.table(suppliersF);


    // TASK 12: Products that have never been sold

    console.log('\n--- Task 12: Products never sold ---');
    const [neverSold] = await db.query(`
      SELECT p.*
      FROM Products p
      LEFT JOIN Sales s ON p.ProductID = s.ProductID
      WHERE s.SaleID IS NULL;
    `);
    console.table(neverSold);


    // TASK 13: All sales along with product name and sale date

    console.log('\n--- Task 13: Sales with product name and date ---');
    const [salesDetails] = await db.query(`
      SELECT s.SaleID, p.ProductName, s.SaleDate
      FROM Sales s
      JOIN Products p ON s.ProductID = p.ProductID;
    `);
    console.table(salesDetails);


    // TASK 14: Create user "store_manager" with SELECT, INSERT, UPDATE on all tables
    
    console.log('\n--- Task 14: Create store_manager user ---');
    await db.query(`CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'StoreManager123!';`);
    await db.query(`GRANT SELECT, INSERT, UPDATE ON ${DB_NAME}.* TO 'store_manager'@'localhost';`);
    await db.query(`FLUSH PRIVILEGES;`);
    console.log('store_manager created and granted SELECT, INSERT, UPDATE on all tables.');


    // TASK 15: Revoke UPDATE permission from store_manager

    console.log('\n--- Task 15: Revoke UPDATE from store_manager ---');
    await db.query(`REVOKE UPDATE ON ${DB_NAME}.* FROM 'store_manager'@'localhost';`);
    await db.query(`FLUSH PRIVILEGES;`);
    console.log('UPDATE permission revoked from store_manager.');


    // TASK 16: Grant DELETE permission to store_manager, only on Sales
    
    console.log('\n--- Task 16: Grant DELETE on Sales only ---');
    await db.query(`GRANT DELETE ON ${DB_NAME}.Sales TO 'store_manager'@'localhost';`);
    await db.query(`FLUSH PRIVILEGES;`);
    console.log('DELETE permission granted to store_manager on Sales table only.');

    console.log('\nAll tasks completed successfully.');
  } catch (err) {
    console.error('Error running tasks:', err);
  } finally {
    await db.end();
  }
}

main();
