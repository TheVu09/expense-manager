/**
 * Data access for `budgets` table.
 */
export class BudgetRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findByMonthYear(year, month) {
    const [rows] = await this.pool.execute(
      `SELECT id, total_amount, month, year, created_at, updated_at
       FROM budgets WHERE year = ? AND month = ?`,
      [year, month]
    );
    return rows[0] ?? null;
  }

  async findById(id) {
    const [rows] = await this.pool.execute(
      `SELECT id, total_amount, month, year, created_at, updated_at FROM budgets WHERE id = ?`,
      [id]
    );
    return rows[0] ?? null;
  }

  async create({ totalAmount, month, year }) {
    const [result] = await this.pool.execute(
      `INSERT INTO budgets (total_amount, month, year) VALUES (?, ?, ?)`,
      [totalAmount, month, year]
    );
    return result.insertId;
  }
}
