/**
 * Data access for `expenses` table.
 */
export class ExpenseRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async create({ dailyLimitId, amount, description }) {
    const [result] = await this.pool.execute(
      `INSERT INTO expenses (daily_limit_id, amount, description) VALUES (?, ?, ?)`,
      [dailyLimitId, amount, description ?? null]
    );
    return result.insertId;
  }

  async sumByDailyLimitId(dailyLimitId) {
    const [rows] = await this.pool.execute(
      `SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE daily_limit_id = ?`,
      [dailyLimitId]
    );
    const raw = rows[0]?.total;
    return typeof raw === 'string' ? parseFloat(raw) : Number(raw);
  }

  async sumByBudgetId(budgetId) {
    const [rows] = await this.pool.execute(
      `SELECT COALESCE(SUM(e.amount), 0) AS total
       FROM expenses e
       INNER JOIN daily_limits d ON d.id = e.daily_limit_id
       WHERE d.budget_id = ?`,
      [budgetId]
    );
    const raw = rows[0]?.total;
    return typeof raw === 'string' ? parseFloat(raw) : Number(raw);
  }
}
