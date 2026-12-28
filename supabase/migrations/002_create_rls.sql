-- =============================================================
-- ROW LEVEL SECURITY — Políticas de acesso
-- Somente admins autenticados com profile podem acessar os dados
-- =============================================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_usages ENABLE ROW LEVEL SECURITY;
ALTER TABLE bonuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_bonuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Função helper: verifica se o user é admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PROFILES: cada um lê o próprio, admins leem todos
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (is_admin() OR id = auth.uid());
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (id = auth.uid());

-- LEADS: admins têm acesso total
CREATE POLICY "leads_select" ON leads FOR SELECT USING (is_admin());
CREATE POLICY "leads_insert" ON leads FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "leads_update" ON leads FOR UPDATE USING (is_admin());
CREATE POLICY "leads_delete" ON leads FOR DELETE USING (is_admin());

-- LEAD INTERACTIONS
CREATE POLICY "lead_interactions_select" ON lead_interactions FOR SELECT USING (is_admin());
CREATE POLICY "lead_interactions_insert" ON lead_interactions FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "lead_interactions_delete" ON lead_interactions FOR DELETE USING (is_admin());

-- STUDENTS
CREATE POLICY "students_select" ON students FOR SELECT USING (is_admin());
CREATE POLICY "students_insert" ON students FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "students_update" ON students FOR UPDATE USING (is_admin());
CREATE POLICY "students_delete" ON students FOR DELETE USING (is_admin());

-- PLANS
CREATE POLICY "plans_select" ON plans FOR SELECT USING (is_admin());
CREATE POLICY "plans_insert" ON plans FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "plans_update" ON plans FOR UPDATE USING (is_admin());
CREATE POLICY "plans_delete" ON plans FOR DELETE USING (is_admin());

-- SALES
CREATE POLICY "sales_select" ON sales FOR SELECT USING (is_admin());
CREATE POLICY "sales_insert" ON sales FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "sales_update" ON sales FOR UPDATE USING (is_admin());
CREATE POLICY "sales_delete" ON sales FOR DELETE USING (is_admin());

-- PAYMENTS
CREATE POLICY "payments_select" ON payments FOR SELECT USING (is_admin());
CREATE POLICY "payments_insert" ON payments FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "payments_update" ON payments FOR UPDATE USING (is_admin());
CREATE POLICY "payments_delete" ON payments FOR DELETE USING (is_admin());

-- FINANCIAL TRANSACTIONS
CREATE POLICY "financial_select" ON financial_transactions FOR SELECT USING (is_admin());
CREATE POLICY "financial_insert" ON financial_transactions FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "financial_update" ON financial_transactions FOR UPDATE USING (is_admin());
CREATE POLICY "financial_delete" ON financial_transactions FOR DELETE USING (is_admin());

-- PROMOTIONS
CREATE POLICY "promotions_select" ON promotions FOR SELECT USING (is_admin());
CREATE POLICY "promotions_insert" ON promotions FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "promotions_update" ON promotions FOR UPDATE USING (is_admin());
CREATE POLICY "promotions_delete" ON promotions FOR DELETE USING (is_admin());

-- PROMOTION USAGES
CREATE POLICY "promo_usages_select" ON promotion_usages FOR SELECT USING (is_admin());
CREATE POLICY "promo_usages_insert" ON promotion_usages FOR INSERT WITH CHECK (is_admin());

-- BONUSES
CREATE POLICY "bonuses_select" ON bonuses FOR SELECT USING (is_admin());
CREATE POLICY "bonuses_insert" ON bonuses FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "bonuses_update" ON bonuses FOR UPDATE USING (is_admin());
CREATE POLICY "bonuses_delete" ON bonuses FOR DELETE USING (is_admin());

-- STUDENT BONUSES
CREATE POLICY "student_bonuses_select" ON student_bonuses FOR SELECT USING (is_admin());
CREATE POLICY "student_bonuses_insert" ON student_bonuses FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "student_bonuses_update" ON student_bonuses FOR UPDATE USING (is_admin());
CREATE POLICY "student_bonuses_delete" ON student_bonuses FOR DELETE USING (is_admin());

-- FINANCIAL GOALS
CREATE POLICY "goals_select" ON financial_goals FOR SELECT USING (is_admin());
CREATE POLICY "goals_insert" ON financial_goals FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "goals_update" ON financial_goals FOR UPDATE USING (is_admin());
CREATE POLICY "goals_delete" ON financial_goals FOR DELETE USING (is_admin());

-- ACTIVITY LOGS (todos os admins leem, inserem via server action)
CREATE POLICY "logs_select" ON activity_logs FOR SELECT USING (is_admin());
CREATE POLICY "logs_insert" ON activity_logs FOR INSERT WITH CHECK (is_admin());
