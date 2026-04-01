/**
 * Data access for `daily_limits` table (per-day budget state).
 */
export class DailyLimitRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findByBudgetIdOrdered(budgetId) {
    const [rows] = await this.pool.execute(
      `SELECT id, budget_id, calendar_date, base_amount, adjusted_amount, carry_over, total_spent
       FROM daily_limits WHERE budget_id = ? ORDER BY calendar_date ASC`,
      [budgetId]
    );
    return rows;
  }

  async findByBudgetAndDate(budgetId, calendarDate) {
    const [rows] = await this.pool.execute(
      `SELECT id, budget_id, calendar_date, base_amount, adjusted_amount, carry_over, total_spent
       FROM daily_limits WHERE budget_id = ? AND calendar_date = ?`,
      [budgetId, calendarDate]
    );
    return rows[0] ?? null;
  }

  async findById(id) {
    const [rows] = await this.pool.execute(
      `SELECT id, budget_id, calendar_date, base_amount, adjusted_amount, carry_over, total_spent
       FROM daily_limits WHERE id = ?`,
      [id]
    );
    return rows[0] ?? null;
  }

  /**
   * Bulk insert daily rows inside a transaction (caller provides connection).
   */
  async insertMany(connection, rows) {
    const sql = `INSERT INTO daily_limits
      (budget_id, calendar_date, base_amount, adjusted_amount, carry_over, total_spent)
      VALUES (?, ?, ?, ?, ?, ?)`;
    for (const r of rows) {
      await connection.execute(sql, [
        r.budgetId,
        r.calendarDate,
        r.baseAmount,
        r.adjustedAmount,
        r.carryOver,
        r.totalSpent,
      ]);
    }
  }

}
