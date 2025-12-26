/**
 * Local Storage Service
 * Replaces Google Sheets API with local storage operations
 * Includes comprehensive dummy data for all sheets
 */

const STORAGE_KEYS = {
    LOGIN_MASTER: 'service_installation_login_master',
    FMS: 'service_installation_fms',
    INSTALLATION: 'service_installation_data',
    DROP_DOWN: 'service_installation_dropdown',
    INTIMATION: 'service_installation_intimation',
    INTIMATION_2: 'service_installation_intimation_2',
    INTIMATION_3: 'service_installation_intimation_3',
    FOLLOW_UP: 'service_installation_follow_up'
};

// Sheet name to storage key mapping
const SHEET_KEY_MAP = {
    'Login Master': STORAGE_KEYS.LOGIN_MASTER,
    'FMS': STORAGE_KEYS.FMS,
    'Service Installation': STORAGE_KEYS.INSTALLATION,
    'Drop-Down Master': STORAGE_KEYS.DROP_DOWN,
    'Service Intimation': STORAGE_KEYS.INTIMATION,
    'Service Installation 2': STORAGE_KEYS.INTIMATION_2,
    'Service Installation 3': STORAGE_KEYS.INTIMATION_3,
    'Service Installation Follow-Up': STORAGE_KEYS.FOLLOW_UP
};

// Generate timestamp in format YYYY-MM-DD HH:mm:ss
const generateTimestamp = (daysAgo = 0) => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// Generate date in format YYYY-MM-DD
const generateDate = (daysFromNow = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// ============================================
// DUMMY DATA DEFINITIONS
// ============================================

/**
 * Login Master Sheet Data
 * Columns: A=Serial, B=Name, C=ID, D=Pass, E=Role, F=Page Access, G=Status, H=Page Options
 */
const getDefaultLoginMaster = () => [
    // Header row (index 0)
    ['Serial No', 'User Name', 'ID', 'Password', 'Role', 'Page Access', 'Status', 'Page Options'],
    // Data rows (index 1+)
    ['SN-001', 'Admin User', 'admin', 'admin123', 'Admin', 'Dashboard, Installation, Installation FollowUp, Intimation Service 1, Intimation Service 2, Intimation Service 3, Settings', 'Activated', 'Dashboard'],
    ['SN-002', 'Admin Two', 'admin2', 'admin456', 'Admin', 'Dashboard, Installation, Settings', 'Activated', 'Installation'],
    ['SN-003', 'John Operator', 'user1', 'user123', 'User', 'Dashboard, Installation, Intimation Service 1', 'Activated', 'Installation FollowUp'],
    ['SN-004', 'Jane Smith', 'user2', 'pass456', 'User', 'Dashboard, Intimation Service 2, Intimation Service 3', 'Activated', 'Intimation Service 1'],
    ['SN-005', 'Old Employee', 'olduser', 'old123', 'User', 'Dashboard', 'Deactivated', 'Intimation Service 2'],
    ['', '', '', '', '', '', '', 'Intimation Service 3'],
    ['', '', '', '', '', '', '', 'Settings']
];

/**
 * Drop-Down Master Sheet Data
 * Column A = Machine Names
 */
const getDefaultDropDown = () => [
    // Header row
    ['Machine Names'],
    // Data rows
    ['CNC Lathe Machine'],
    ['Hydraulic Press 500T'],
    ['Industrial Robot Arm'],
    ['Laser Cutting System'],
    ['Assembly Line Conveyor'],
    ['Welding Station Auto'],
    ['Packaging Machine Pro'],
    ['Quality Testing Unit'],
    ['Grinding Machine HD'],
    ['Milling Center VMC'],
    ['Injection Molding Unit'],
    ['Surface Treatment System'],
    ['Heat Treatment Furnace'],
    ['Precision Drilling Unit']
];

/**
 * FMS Sheet Data (Order Data)
 * Columns: A=Serial, B=Order No, C=Installation Required, D=Company Name, 
 * E=Contact Person, F=Contact No, G=Invoice Date, H=Invoice No, 
 * I=Invoice Copy, J=Actual Material RCVD, K=Status Flag, L=Processed Flag
 */
const getDefaultFMS = () => {
    // First 6 rows are headers/empty (data starts from row 7 / index 6)
    const headerRows = [
        ['', '', '', '', '', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', '', '', '', '', ''],
        ['Serial', 'Order No', 'Installation Required', 'Company Name', 'Contact Person Name', 'Contact Person No', 'Invoice Date', 'Invoice No', 'Invoice Copy Upload', 'Actual Material RCVD', 'Status', 'Processed']
    ];

    const dataRows = [
        // Pending installations (K filled, L empty)
        ['1', 'ORD-2024-001', 'Yes', 'Acme Industries Pvt Ltd', 'Rajesh Kumar', '9876543210', generateDate(-10), 'INV-2024-1001', 'https://drive.google.com/file/d/sample1', generateTimestamp(5), 'Ready', ''],
        ['2', 'ORD-2024-002', 'Yes', 'Tech Solutions Inc', 'Priya Sharma', '9876543211', generateDate(-8), 'INV-2024-1002', 'https://drive.google.com/file/d/sample2', generateTimestamp(4), 'Ready', ''],
        ['3', 'ORD-2024-003', 'Yes', 'Global Manufacturing Co', 'Amit Patel', '9876543212', generateDate(-7), 'INV-2024-1003', 'https://drive.google.com/file/d/sample3', generateTimestamp(3), 'Ready', ''],
        ['4', 'ORD-2024-004', 'Yes', 'Precision Engineering Ltd', 'Sunita Verma', '9876543213', generateDate(-6), 'INV-2024-1004', '', generateTimestamp(2), 'Ready', ''],
        ['5', 'ORD-2024-005', 'Yes', 'Dynamic Systems Corp', 'Vikram Singh', '9876543214', generateDate(-5), 'INV-2024-1005', 'https://drive.google.com/file/d/sample5', generateTimestamp(1), 'Ready', ''],
        // Completed (both K and L filled)
        ['6', 'ORD-2024-006', 'Yes', 'Atlas Automation Ltd', 'Neha Gupta', '9876543215', generateDate(-15), 'INV-2024-1006', 'https://drive.google.com/file/d/sample6', generateTimestamp(10), 'Ready', generateTimestamp(8)],
        ['7', 'ORD-2024-007', 'Yes', 'Prime Tech Industries', 'Rohit Jain', '9876543216', generateDate(-12), 'INV-2024-1007', 'https://drive.google.com/file/d/sample7', generateTimestamp(9), 'Ready', generateTimestamp(7)],
        ['8', 'ORD-2024-008', 'Yes', 'Spectrum Electronics Pvt Ltd', 'Kavita Reddy', '9876543217', generateDate(-20), 'INV-2024-1008', '', generateTimestamp(15), 'Ready', generateTimestamp(12)],
        // Not ready yet (K empty)
        ['9', 'ORD-2024-009', 'Yes', 'Fusion Dynamics Inc', 'Arjun Mehta', '9876543218', generateDate(-3), 'INV-2024-1009', 'https://drive.google.com/file/d/sample9', '', '', ''],
        ['10', 'ORD-2024-010', 'No', 'Metro Engineering Works', 'Deepa Nair', '9876543219', generateDate(-2), 'INV-2024-1010', 'https://drive.google.com/file/d/sample10', '', '', '']
    ];

    return [...headerRows, ...dataRows];
};

/**
 * Service Installation Sheet Data
 * Comprehensive columns A through AK (37+ columns)
 * Key columns for flow logic:
 * - L (11): Installation timestamp
 * - M (12): Installation processed
 * - V (21): Intimation 1 timestamp  
 * - W (22): Intimation 1 processed
 * - AC (28): Intimation 2 timestamp
 * - AD (29): Intimation 2 processed
 * - AJ (35): Intimation 3 timestamp / Complete Service
 * - AK (36): Complete Service timestamp
 */
const getDefaultInstallation = () => {
    // First 6 rows are headers (data starts from row 7 / index 6)
    const headerRows = [
        Array(40).fill(''),
        Array(40).fill(''),
        Array(40).fill(''),
        Array(40).fill(''),
        Array(40).fill(''),
        ['Timestamp', 'Serial No', 'Order No', 'Company Name', 'Contact Person Name', 'Contact Person No',
            'Invoice No', 'Invoice Date', 'Invoice Copy', 'Machine Name', 'Remarks',
            'Installation Date', 'Installation Processed', 'Col N', 'Col O', 'Col P',
            'Installation/Service', 'Engineer Name', 'Service Video Upload', 'Col T', 'Remarks 2',
            'Intimation 1 Date', 'Intimation 1 Processed', 'Col X', 'Col Y', 'Working Hours Shared',
            'Next Date', 'Customer Remarks', 'Intimation 2 Date', 'Intimation 2 Processed',
            'Col AE', 'Col AF', 'Working Hours 2', 'Next Date 2', 'Customer Remarks 2',
            'Intimation 3 Date', 'Complete Service', 'Col AL', 'Col AM', 'Col AN']
    ];

    // Helper to create a row with proper length
    const createRow = (data) => {
        const row = Array(40).fill('');
        data.forEach((val, idx) => { row[idx] = val; });
        return row;
    };

    const dataRows = [
        // Row 1: Pending Installation (L=11 empty) - Should show in Installation Pending
        createRow([
            generateTimestamp(5), 'SN-001', 'ORD-2024-006', 'Atlas Automation Ltd', 'Neha Gupta', '9876543215',
            'INV-2024-1006', generateDate(-15), 'https://drive.google.com/file/d/sample6', 'CNC Lathe Machine', 'Initial installation',
            generateTimestamp(4), '' // L filled, M empty = pending installation
        ]),

        // Row 2: Completed Installation, Pending Intimation 1 (V=21 filled, W=22 empty)
        createRow([
            generateTimestamp(10), 'SN-002', 'ORD-2024-007', 'Prime Tech Industries', 'Rohit Jain', '9876543216',
            'INV-2024-1007', generateDate(-12), 'https://drive.google.com/file/d/sample7', 'Hydraulic Press 500T', 'Rush order',
            generateTimestamp(8), generateTimestamp(8), '', '', '',
            'Installation', 'Engineer Ramesh', 'https://drive.google.com/file/d/video1', '', 'Installation completed successfully',
            generateTimestamp(6), '' // V filled, W empty = pending intimation 1
        ]),

        // Row 3: Completed Intimation 1, Pending Intimation 2 (AC=28 filled, AD=29 empty)
        (() => {
            const row = createRow([
                generateTimestamp(15), 'SN-003', 'ORD-2024-008', 'Spectrum Electronics Pvt Ltd', 'Kavita Reddy', '9876543217',
                'INV-2024-1008', generateDate(-20), '', 'Industrial Robot Arm', 'Standard installation',
                generateTimestamp(12), generateTimestamp(12), '', '', '',
                'Service', 'Engineer Suresh', 'https://drive.google.com/file/d/video2', '', 'All parameters checked',
                generateTimestamp(10), generateTimestamp(10), '', '', '8 hours', generateDate(5), 'Running fine'
            ]);
            row[28] = generateTimestamp(8); // AC: Intimation 2 date filled
            row[29] = ''; // AD: empty = pending intimation 2
            return row;
        })(),

        // Row 4: Pending Intimation 3 (AJ=35 filled, AK=36 empty)
        (() => {
            const row = createRow([
                generateTimestamp(20), 'SN-004', 'ORD-2024-003', 'Global Manufacturing Co', 'Amit Patel', '9876543212',
                'INV-2024-1003', generateDate(-25), 'https://drive.google.com/file/d/sample3', 'Laser Cutting System', 'Priority customer',
                generateTimestamp(18), generateTimestamp(18), '', '', '',
                'Installation', 'Engineer Vikram', 'https://drive.google.com/file/d/video3', '', 'Calibration done',
                generateTimestamp(16), generateTimestamp(16), '', '', '10 hours', generateDate(-2), 'Minor adjustments needed'
            ]);
            row[28] = generateTimestamp(14); // AC
            row[29] = generateTimestamp(14); // AD
            row[32] = '8 hours'; // AG: Working Hours 2
            row[33] = generateDate(3); // AH: Next Date 2
            row[34] = 'Running smoothly'; // AI: Customer Remarks 2
            row[35] = generateTimestamp(12); // AJ: Intimation 3 date filled
            row[36] = ''; // AK: empty = pending service 3
            return row;
        })(),

        // Row 5: Fully Completed (AJ and AK both filled)
        (() => {
            const row = createRow([
                generateTimestamp(30), 'SN-005', 'ORD-2024-001', 'Acme Industries Pvt Ltd', 'Rajesh Kumar', '9876543210',
                'INV-2024-1001', generateDate(-35), 'https://drive.google.com/file/d/sample1', 'Assembly Line Conveyor', 'VIP client',
                generateTimestamp(28), generateTimestamp(28), '', '', '',
                'Installation', 'Engineer Prakash', 'https://drive.google.com/file/d/video4', '', 'Excellent installation',
                generateTimestamp(25), generateTimestamp(25), '', '', '12 hours', generateDate(-10), 'Very satisfied'
            ]);
            row[28] = generateTimestamp(22); // AC
            row[29] = generateTimestamp(22); // AD
            row[32] = '10 hours'; // AG
            row[33] = generateDate(-5); // AH
            row[34] = 'Production started'; // AI
            row[35] = generateTimestamp(18); // AJ
            row[36] = generateTimestamp(15); // AK - Complete!
            return row;
        })(),

        // Row 6: Another pending Intimation 1
        createRow([
            generateTimestamp(3), 'SN-006', 'ORD-2024-002', 'Tech Solutions Inc', 'Priya Sharma', '9876543211',
            'INV-2024-1002', generateDate(-8), 'https://drive.google.com/file/d/sample2', 'Welding Station Auto', 'Urgent delivery',
            generateTimestamp(2), generateTimestamp(2), '', '', '',
            'Service', 'Engineer Mohan', 'https://drive.google.com/file/d/video5', '', 'Service completed',
            generateTimestamp(1), '' // Pending intimation 1
        ]),

        // Row 7: Another pending installation
        createRow([
            generateTimestamp(1), 'SN-007', 'ORD-2024-004', 'Precision Engineering Ltd', 'Sunita Verma', '9876543213',
            'INV-2024-1004', generateDate(-6), '', 'Packaging Machine Pro', 'New customer',
            generateTimestamp(0), '' // Pending installation
        ]),

        // Row 8: Fully completed older record
        (() => {
            const row = createRow([
                generateTimestamp(45), 'SN-008', 'ORD-2024-005', 'Dynamic Systems Corp', 'Vikram Singh', '9876543214',
                'INV-2024-1005', generateDate(-50), 'https://drive.google.com/file/d/sample5', 'Quality Testing Unit', 'Annual contract',
                generateTimestamp(42), generateTimestamp(42), '', '', '',
                'Installation', 'Engineer Anil', 'https://drive.google.com/file/d/video6', '', 'All tests passed',
                generateTimestamp(38), generateTimestamp(38), '', '', '6 hours', generateDate(-30), 'Working perfectly'
            ]);
            row[28] = generateTimestamp(35);
            row[29] = generateTimestamp(35);
            row[32] = '8 hours';
            row[33] = generateDate(-25);
            row[34] = 'No issues';
            row[35] = generateTimestamp(30);
            row[36] = generateTimestamp(28);
            return row;
        })()
    ];

    return [...headerRows, ...dataRows];
};

/**
 * Service Intimation Sheet Data (Intimation 1)
 * Columns: A=Timestamp, B=Intimation No, C=Serial No, D=Order No, 
 * E=Follow-up Status, F=Working Hours, G=Next Date, H=Remarks
 */
const getDefaultIntimation = () => {
    const headerRows = [
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        ['Timestamp', 'Intimation No', 'Serial No', 'Order No', 'Follow-up Status', 'Working Hours', 'Next Date', 'Remarks']
    ];

    const dataRows = [
        [generateTimestamp(10), 'IS-001', 'SN-003', 'ORD-2024-008', 'Pending', '8 hours', generateDate(5), 'Initial follow-up scheduled'],
        [generateTimestamp(8), 'IS-002', 'SN-004', 'ORD-2024-003', 'Pending', '10 hours', generateDate(-2), 'Customer requested callback'],
        [generateTimestamp(6), 'IS-003', 'SN-005', 'ORD-2024-001', 'Done', '12 hours', '', 'Successfully completed'],
        [generateTimestamp(4), 'IS-004', 'SN-008', 'ORD-2024-005', 'Done', '6 hours', '', 'All issues resolved']
    ];

    return [...headerRows, ...dataRows];
};

/**
 * Service Installation 2 Sheet Data (Intimation 2)
 */
const getDefaultIntimation2 = () => {
    const headerRows = [
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        ['Timestamp', 'Intimation No', 'Serial No', 'Order No', 'Follow-up Status', 'Working Hours', 'Next Date', 'Remarks']
    ];

    const dataRows = [
        [generateTimestamp(14), 'IS-001', 'SN-004', 'ORD-2024-003', 'Pending', '8 hours', generateDate(3), 'Second follow-up'],
        [generateTimestamp(12), 'IS-002', 'SN-005', 'ORD-2024-001', 'Done', '10 hours', '', 'Production running smoothly'],
        [generateTimestamp(10), 'IS-003', 'SN-008', 'ORD-2024-005', 'Done', '8 hours', '', 'Customer satisfied']
    ];

    return [...headerRows, ...dataRows];
};

/**
 * Service Installation 3 Sheet Data (Intimation 3)
 */
const getDefaultIntimation3 = () => {
    const headerRows = [
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        Array(10).fill(''),
        ['Timestamp', 'Intimation No', 'Serial No', 'Order No', 'Follow-up Status', 'Working Hours', 'Next Date', 'Remarks']
    ];

    const dataRows = [
        [generateTimestamp(18), 'IS-001', 'SN-005', 'ORD-2024-001', 'Done', '12 hours', '', 'Final follow-up completed'],
        [generateTimestamp(15), 'IS-002', 'SN-008', 'ORD-2024-005', 'Done', '8 hours', '', 'System fully operational']
    ];

    return [...headerRows, ...dataRows];
};

/**
 * Service Installation Follow-Up Sheet Data
 */
const getDefaultFollowUp = () => {
    const headerRows = [
        Array(15).fill(''),
        Array(15).fill(''),
        Array(15).fill(''),
        Array(15).fill(''),
        Array(15).fill(''),
        ['Timestamp', 'Serial No', 'Order No', 'Company Name', 'Contact Person', 'Contact No',
            'Machine Name', 'Follow-up Type', 'Status', 'Working Hours', 'Next Date', 'Remarks', 'Engineer', 'Created By', 'Notes']
    ];

    const dataRows = [
        [generateTimestamp(5), 'SN-002', 'ORD-2024-007', 'Prime Tech Industries', 'Rohit Jain', '9876543216',
            'Hydraulic Press 500T', 'Installation Follow-up', 'Pending', '8 hours', generateDate(7), 'Scheduled maintenance', 'Engineer Ramesh', 'Admin', ''],
        [generateTimestamp(10), 'SN-003', 'ORD-2024-008', 'Spectrum Electronics Pvt Ltd', 'Kavita Reddy', '9876543217',
            'Industrial Robot Arm', 'Service Follow-up', 'In Progress', '6 hours', generateDate(3), 'Calibration check', 'Engineer Suresh', 'Admin', ''],
        [generateTimestamp(15), 'SN-005', 'ORD-2024-001', 'Acme Industries Pvt Ltd', 'Rajesh Kumar', '9876543210',
            'Assembly Line Conveyor', 'Final Inspection', 'Completed', '12 hours', '', 'All OK', 'Engineer Prakash', 'Admin', 'Customer very satisfied']
    ];

    return [...headerRows, ...dataRows];
};

// ============================================
// LOCAL STORAGE SERVICE CLASS
// ============================================

class LocalStorageService {
    constructor() {
        this.initializeData();
    }

    /**
     * Initialize default data if not exists
     */
    initializeData() {
        // Initialize each sheet with default data if not present
        if (!localStorage.getItem(STORAGE_KEYS.LOGIN_MASTER)) {
            localStorage.setItem(STORAGE_KEYS.LOGIN_MASTER, JSON.stringify(getDefaultLoginMaster()));
        }
        if (!localStorage.getItem(STORAGE_KEYS.DROP_DOWN)) {
            localStorage.setItem(STORAGE_KEYS.DROP_DOWN, JSON.stringify(getDefaultDropDown()));
        }
        if (!localStorage.getItem(STORAGE_KEYS.FMS)) {
            localStorage.setItem(STORAGE_KEYS.FMS, JSON.stringify(getDefaultFMS()));
        }
        if (!localStorage.getItem(STORAGE_KEYS.INSTALLATION)) {
            localStorage.setItem(STORAGE_KEYS.INSTALLATION, JSON.stringify(getDefaultInstallation()));
        }
        if (!localStorage.getItem(STORAGE_KEYS.INTIMATION)) {
            localStorage.setItem(STORAGE_KEYS.INTIMATION, JSON.stringify(getDefaultIntimation()));
        }
        if (!localStorage.getItem(STORAGE_KEYS.INTIMATION_2)) {
            localStorage.setItem(STORAGE_KEYS.INTIMATION_2, JSON.stringify(getDefaultIntimation2()));
        }
        if (!localStorage.getItem(STORAGE_KEYS.INTIMATION_3)) {
            localStorage.setItem(STORAGE_KEYS.INTIMATION_3, JSON.stringify(getDefaultIntimation3()));
        }
        if (!localStorage.getItem(STORAGE_KEYS.FOLLOW_UP)) {
            localStorage.setItem(STORAGE_KEYS.FOLLOW_UP, JSON.stringify(getDefaultFollowUp()));
        }
    }

    /**
     * Get storage key for a sheet name
     */
    getStorageKey(sheetName) {
        // Handle sheet name variations
        const normalizedName = sheetName?.trim();
        return SHEET_KEY_MAP[normalizedName] || null;
    }

    /**
     * Get data from a sheet (simulates API getData)
     * @param {string} sheetName - Name of the sheet
     * @returns {Promise<{success: boolean, data: Array}>}
     */
    async getData(sheetName) {
        return new Promise((resolve) => {
            // Simulate network delay
            setTimeout(() => {
                try {
                    const key = this.getStorageKey(sheetName);
                    if (!key) {
                        console.warn(`Unknown sheet: ${sheetName}`);
                        resolve({ success: false, data: [], error: `Unknown sheet: ${sheetName}` });
                        return;
                    }

                    const data = localStorage.getItem(key);
                    if (data) {
                        resolve({ success: true, data: JSON.parse(data) });
                    } else {
                        // Re-initialize if data missing
                        this.initializeData();
                        const newData = localStorage.getItem(key);
                        resolve({ success: true, data: newData ? JSON.parse(newData) : [] });
                    }
                } catch (error) {
                    console.error('Error getting data:', error);
                    resolve({ success: false, data: [], error: error.message });
                }
            }, 100); // Small delay for UI feedback
        });
    }

    /**
     * Insert a new row into a sheet (simulates API insert)
     * @param {string} sheetName - Name of the sheet
     * @param {Array} rowData - Row data to insert
     * @returns {Promise<{success: boolean}>}
     */
    async insert(sheetName, rowData) {
        return new Promise((resolve) => {
            setTimeout(() => {
                try {
                    const key = this.getStorageKey(sheetName);
                    if (!key) {
                        resolve({ success: false, error: `Unknown sheet: ${sheetName}` });
                        return;
                    }

                    const data = JSON.parse(localStorage.getItem(key) || '[]');
                    data.push(rowData);
                    localStorage.setItem(key, JSON.stringify(data));
                    resolve({ success: true });
                } catch (error) {
                    console.error('Error inserting data:', error);
                    resolve({ success: false, error: error.message });
                }
            }, 100);
        });
    }

    /**
     * Update a row in a sheet (simulates API update)
     * @param {string} sheetName - Name of the sheet
     * @param {number} rowIndex - Row index (1-based like spreadsheet)
     * @param {Array} rowData - New row data
     * @returns {Promise<{success: boolean}>}
     */
    async update(sheetName, rowIndex, rowData) {
        return new Promise((resolve) => {
            setTimeout(() => {
                try {
                    const key = this.getStorageKey(sheetName);
                    if (!key) {
                        resolve({ success: false, error: `Unknown sheet: ${sheetName}` });
                        return;
                    }

                    const data = JSON.parse(localStorage.getItem(key) || '[]');
                    // rowIndex is 1-based, convert to 0-based
                    const idx = rowIndex - 1;
                    if (idx >= 0 && idx < data.length) {
                        data[idx] = rowData;
                        localStorage.setItem(key, JSON.stringify(data));
                        resolve({ success: true });
                    } else {
                        resolve({ success: false, error: `Invalid row index: ${rowIndex}` });
                    }
                } catch (error) {
                    console.error('Error updating data:', error);
                    resolve({ success: false, error: error.message });
                }
            }, 100);
        });
    }

    /**
     * Update a single cell in a sheet (simulates API updateCell)
     * @param {string} sheetName - Name of the sheet
     * @param {number} row - Row number (1-based)
     * @param {number} column - Column number (1-based)
     * @param {any} value - New value
     * @returns {Promise<{success: boolean}>}
     */
    async updateCell(sheetName, row, column, value) {
        return new Promise((resolve) => {
            setTimeout(() => {
                try {
                    const key = this.getStorageKey(sheetName);
                    if (!key) {
                        resolve({ success: false, error: `Unknown sheet: ${sheetName}` });
                        return;
                    }

                    const data = JSON.parse(localStorage.getItem(key) || '[]');
                    // Convert to 0-based indices
                    const rowIdx = row - 1;
                    const colIdx = column - 1;

                    if (rowIdx >= 0 && rowIdx < data.length) {
                        // Ensure the row has enough columns
                        while (data[rowIdx].length <= colIdx) {
                            data[rowIdx].push('');
                        }
                        data[rowIdx][colIdx] = value;
                        localStorage.setItem(key, JSON.stringify(data));
                        resolve({ success: true });
                    } else {
                        resolve({ success: false, error: `Invalid row: ${row}` });
                    }
                } catch (error) {
                    console.error('Error updating cell:', error);
                    resolve({ success: false, error: error.message });
                }
            }, 100);
        });
    }

    /**
     * Reset all data to defaults (useful for testing)
     */
    resetAllData() {
        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
        this.initializeData();
    }

    /**
     * Clear user session data
     */
    clearUserSession() {
        localStorage.removeItem('service_installation_user');
    }
}

// Export singleton instance
const localStorageService = new LocalStorageService();
export default localStorageService;

// Also export the class for advanced usage
export { LocalStorageService, STORAGE_KEYS, SHEET_KEY_MAP };
