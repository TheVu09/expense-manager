-- Run this script once against your MySQL database to create tables.
-- mysql -u root -p expense_manager < src/db/schema.sql

CREATE DATABASE IF NOT EXISTS expense_manager;
USE expense_manager;

CREATE TABLE IF NOT EXISTS budgets (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  total_amount DECIMAL(14, 2) NOT NULL,
  month TINYINT UNSIGNED NOT NULL,
  year SMALLINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_budget_month_year (year, month),
  CONSTRAINT chk_month CHECK (month BETWEEN 1 AND 12)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS daily_limits (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  budget_id INT UNSIGNED NOT NULL,
  calendar_date DATE NOT NULL,
  base_amount DECIMAL(14, 2) NOT NULL,
  adjusted_amount DECIMAL(14, 2) NOT NULL,
  carry_over DECIMAL(14, 2) NOT NULL DEFAULT 0.00 COMMENT 'Rolled from previous day: adjusted_prev - total_spent_prev',
  total_spent DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_budget_calendar_date (budget_id, calendar_date),
  KEY idx_daily_limits_budget_date (budget_id, calendar_date),
  CONSTRAINT fk_daily_limits_budget
    FOREIGN KEY (budget_id) REFERENCES budgets (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS expenses (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  daily_limit_id INT UNSIGNED NOT NULL,
  amount DECIMAL(14, 2) NOT NULL,
  description VARCHAR(512) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_expenses_daily_limit (daily_limit_id),
  CONSTRAINT fk_expenses_daily_limit
    FOREIGN KEY (daily_limit_id) REFERENCES daily_limits (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
