// Canonical department names used by the admin panel, registration form and quotas.
const DEPARTMENTS = [
    'Co-operate',
    'Admin Department',
    'Marketing Department',
    'Credit Department',
    'HR Department',
    'Operations Department',
    'Finance Department',
    'Procurement Department',
    'Logistic Department',
    'Global Department',
    'Audit Department',
    'IT Department',
    'Temporary Poll'
];

// Keys are lower-case department values with spaces and punctuation removed.
const DEPARTMENT_ALIASES = {
    cooperate: 'Co-operate',
    admin: 'Admin Department',
    admindepartment: 'Admin Department',
    marketing: 'Marketing Department',
    marketingdepartment: 'Marketing Department',
    credit: 'Credit Department',
    creditdepartment: 'Credit Department',
    hr: 'HR Department',
    hrdepartment: 'HR Department',
    operation: 'Operations Department',
    operations: 'Operations Department',
    operationsdepartment: 'Operations Department',
    finance: 'Finance Department',
    financedepartment: 'Finance Department',
    procurement: 'Procurement Department',
    procurementdepartment: 'Procurement Department',
    logistic: 'Logistic Department',
    logistics: 'Logistic Department',
    logisticdepartment: 'Logistic Department',
    logisticsdepartment: 'Logistic Department',
    global: 'Global Department',
    globaldepartment: 'Global Department',
    audit: 'Audit Department',
    auditdepartment: 'Audit Department',
    it: 'IT Department',
    itdepartment: 'IT Department',
    temporary: 'Temporary Poll',
    tempory: 'Temporary Poll',
    temporarypoll: 'Temporary Poll',
    temporarypool: 'Temporary Poll'
};

function normalizeDepartment(value) {
    if (value === null || value === undefined) return value;
    const trimmed = String(value).trim();
    if (!trimmed) return trimmed;
    const key = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '');
    return DEPARTMENT_ALIASES[key] || trimmed;
}

module.exports = {
    DEPARTMENTS,
    normalizeDepartment
};
