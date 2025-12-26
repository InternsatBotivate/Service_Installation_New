import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, User, Phone, Key, Shield, Save, Loader2, Layout, Eye, EyeOff, CheckCircle } from "lucide-react";
import { useToast } from '../../contexts/ToastContext';
import localStorageService from '../../services/localStorageService';

const Settings = () => {
  const { showToast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [pageOptions, setPageOptions] = useState([]); // Store available pages
  const [showPassword, setShowPassword] = useState(false); // Toggle password visibility in form
  const [showSuccessPopup, setShowSuccessPopup] = useState(false); // Success popup state
  const [visiblePasswords, setVisiblePasswords] = useState({}); // Track visible passwords in table

  const [formData, setFormData] = useState({
    serialNo: "",
    userName: "",
    userId: "",
    password: "",
    role: "User",
    pageAccess: [], // Store selected pages
    status: "Activated", // Status: Activated or Deactivated
  });

  // Fetch page options from Login Master sheet column H
  const fetchPageOptions = async () => {
    try {
      // Fetch from Login Master sheet using local storage service
      const result = await localStorageService.getData('Login Master');

      let options = [];
      if (result.success && result.data) {
        // Column H is index 7
        // Start from row 2 (index 1 since 0 is header)
        options = result.data
          .slice(1) // Skip header row
          .map(row => row[7]) // Column H (index 7)
          .filter(Boolean) // Remove empty/null
          .map(s => s.trim()) // Trim whitespace
          .filter(s => s.length > 0); // Remove empty strings

        // Get unique values
        options = [...new Set(options)];
      }

      // Default page options if none found
      const defaultOptions = ["Dashboard", "Installation", "Installation FollowUp", "Intimation Service 1", "Intimation Service 2", "Intimation Service 3", "Settings"];

      if (options.length === 0) {
        setPageOptions(defaultOptions);
      } else {
        setPageOptions(options);
      }
    } catch (error) {
      console.error("Error fetching page options:", error);
      // Fallback
      setPageOptions(["Dashboard", "Installation", "Installation FollowUp", "Intimation Service 1", "Intimation Service 2", "Intimation Service 3", "Settings"]);
    }
  };

  // Fetch users from local storage
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const result = await localStorageService.getData('Login Master');

      if (result.success && result.data) {
        const sheetData = result.data;
        const usersData = [];

        // Start from row 2 (index 1) as per specification
        for (let i = 1; i < sheetData.length; i++) {
          const row = sheetData[i];

          // Check if row has at least basic data (Serial No in column A)
          if (row[0]) { // Column A has data (Serial No)
            const user = {
              id: i + 1, // Use row number as ID for editing
              serialNo: row[0] || '', // Column A - Serial No
              userName: row[1] || '', // Column B - User Name
              userId: row[2] || '', // Column C - ID
              password: row[3] || '', // Column D - Pass
              role: row[4] || 'User', // Column E - Role
              pageAccess: row[5] ? String(row[5]).split(',').map(s => s.trim()).filter(Boolean) : [], // Column F - Page Access
              status: row[6] || 'Activated', // Column G - Status
              rowIndex: i + 1 // Store actual row index for updates
            };
            usersData.push(user);
          }
        }

        setUsers(usersData);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      showToast('Failed to load users. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Generate new Serial Number (SN-001, SN-002, etc.)
  const generateSerialNo = () => {
    if (users.length === 0) return 'SN-001';

    // Find the highest serial number
    const lastUser = users[users.length - 1];
    const match = lastUser.serialNo.match(/SN-(\d+)/);

    if (match) {
      const nextNum = parseInt(match[1]) + 1;
      return `SN-${String(nextNum).padStart(3, '0')}`;
    }

    // If no match found, generate based on count
    return `SN-${String(users.length + 1).padStart(3, '0')}`;
  };

  // Load users on component mount
  useEffect(() => {
    fetchUsers();
    fetchPageOptions();
  }, []);

  const handleAddNewUser = () => {
    setFormData({
      serialNo: generateSerialNo(),
      userName: "",
      userId: "",
      password: "",
      role: "User",
      pageAccess: [],
      status: "Activated",
    });
    setEditingUser(null);
    setShowModal(true);
  };

  const handleEdit = (user) => {
    setFormData({
      serialNo: user.serialNo,
      userName: user.userName,
      userId: user.userId,
      password: user.password,
      role: user.role,
      pageAccess: user.pageAccess || [],
      status: user.status || 'Activated',
    });
    setEditingUser(user);
    setShowModal(true);
  };

  const handleDelete = async (user) => {
    // Prevent deactivation of first admin (row index 2 = first data row)
    if (user.rowIndex === 2 && user.role === 'Admin') {
      showToast('Cannot deactivate the first admin user!', 'error');
      return;
    }

    if (window.confirm(`Are you sure you want to deactivate user "${user.userName}"?`)) {
      try {
        setLoading(true);

        // Prepare row data with status set to Deactivated
        const rowData = [
          user.serialNo,
          user.userName,
          user.userId,
          user.password,
          user.role,
          user.pageAccess.join(", "),
          "Deactivated" // Column G - Status
        ];

        const result = await localStorageService.update('Login Master', user.rowIndex, rowData);

        if (result.success) {
          showToast('User deactivated successfully!', 'success');
          await fetchUsers(); // Refresh data
        } else {
          throw new Error(result.error || 'Failed to deactivate user');
        }
      } catch (error) {
        console.error('Error deactivating user:', error);
        showToast(`Error deactivating user: ${error.message}`, 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePageAccessChange = (page) => {
    setFormData((prev) => {
      const currentAccess = prev.pageAccess || [];
      if (currentAccess.includes(page)) {
        return { ...prev, pageAccess: currentAccess.filter(p => p !== page) };
      } else {
        return { ...prev, pageAccess: [...currentAccess, page] };
      }
    });
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.userName.trim()) {
      showToast("Please enter user name", 'error');
      return;
    }
    if (!formData.userId.trim()) {
      showToast("Please enter user ID", 'error');
      return;
    }
    if (!formData.password.trim()) {
      showToast("Please enter password", 'error');
      return;
    }
    if (!formData.role.trim()) {
      showToast("Please select role", 'error');
      return;
    }

    try {
      setLoading(true);

      // Prepare row data according to sheet columns
      const rowData = [
        formData.serialNo, // Column A - Serial No
        formData.userName, // Column B - User Name
        formData.userId,   // Column C - ID
        formData.password, // Column D - Pass
        formData.role,     // Column E - Role
        formData.pageAccess.join(", "), // Column F - Page Access
        formData.status    // Column G - Status
      ];

      let result;
      if (editingUser) {
        // Update existing row
        result = await localStorageService.update('Login Master', editingUser.rowIndex, rowData);
      } else {
        // Insert new row
        result = await localStorageService.insert('Login Master', rowData);
      }

      if (result.success) {
        // Reset form
        setFormData({
          serialNo: "",
          userName: "",
          userId: "",
          password: "",
          role: "User",
          pageAccess: [],
          status: "Activated",
        });

        setEditingUser(null);
        setShowModal(false);
        setShowSuccessPopup(true);

        // Auto-hide success popup after 5 seconds
        setTimeout(() => {
          setShowSuccessPopup(false);
        }, 5000);

        // Refresh data from storage
        await fetchUsers();
      } else {
        throw new Error(result.error || 'Failed to save user');
      }
    } catch (error) {
      console.error('Error saving user:', error);
      showToast(`Error saving user: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      serialNo: "",
      userName: "",
      userId: "",
      password: "",
      role: "User",
      pageAccess: [],
      status: "Activated",
    });
    setEditingUser(null);
    setShowModal(false);
  };

  // Count the number of activated admin users
  const activatedAdminCount = users.filter(u => u.role === 'Admin' && u.status === 'Activated').length;

  return (
    <div className="h-[88vh] bg-gray-50 flex flex-col overflow-hidden">


      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-gray-200">
        <div className="flex flex-col gap-4 px-4 py-3 lg:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800">System Users</h1>
            <p className="text-sm text-gray-500">Manage system users and access controls</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleAddNewUser}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition-all hover:opacity-90 shadow-sm disabled:opacity-50"
              style={{ backgroundColor: '#0284c7' }}
              disabled={loading}
            >
              <Plus className="w-4 h-4" />
              Add New User
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 lg:p-6 relative">
        {loading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/50 backdrop-blur-sm">
            <Loader2 className="w-8 h-8 text-sky-600 animate-spin" />
          </div>
        )}
        {/* Users Table - Desktop */}
        <div className="hidden lg:block bg-white rounded-lg border border-gray-200 shadow-sm overflow-x-auto">
          <div className="min-w-full">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider text-left text-gray-700 uppercase">Serial No</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider text-left text-gray-700 uppercase">Name</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider text-left text-gray-700 uppercase">User ID</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider text-left text-gray-700 uppercase">Password</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider text-left text-gray-700 uppercase">Role</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider text-left text-gray-700 uppercase">Page Access</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider text-left text-gray-700 uppercase">Status</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider text-left text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.serialNo}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.userName}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{user.userId}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="flex items-center gap-2">
                          <span>{visiblePasswords[user.id] ? user.password : "•".repeat(user.password.length)}</span>
                          <button
                            type="button"
                            onClick={() => setVisiblePasswords(prev => ({ ...prev, [user.id]: !prev[user.id] }))}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {visiblePasswords[user.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${user.role === "Admin" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="flex flex-wrap gap-1">
                          {user.pageAccess && user.pageAccess.length > 0 ? (
                            user.pageAccess.map((page, idx) => (
                              <span key={idx} className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded">{page}</span>
                            ))
                          ) : (
                            <span className="text-gray-400 italic">None</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${user.status === "Activated" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                          {user.status || 'Activated'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {/* Hide buttons if this is the only activated admin */}
                        {(user.role === 'Admin' && user.status === 'Activated' && activatedAdminCount <= 1) ? (
                          <span className="text-xs text-gray-400 italic">Protected (Only Admin)</span>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(user)}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors disabled:opacity-50"
                              disabled={loading}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(user)}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
                              disabled={loading}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Deactivate
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col gap-2 items-center">
                        <User className="w-12 h-12 text-gray-400" />
                        <span>No users found. Add your first user to get started.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Users Cards - Mobile */}
        <div className="lg:hidden space-y-4">
          {users.length > 0 ? (
            users.map((user) => (
              <div key={user.id} className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-base font-bold text-gray-900">{user.userName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-medium text-gray-600">{user.serialNo}</span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${user.role === "Admin" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}`}>
                        {user.role}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${user.status === "Activated" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                        {user.status || 'Activated'}
                      </span>
                    </div>
                  </div>
                  {/* Hide buttons if this is the only activated admin */}
                  {(user.role === 'Admin' && user.status === 'Activated' && activatedAdminCount <= 1) ? (
                    <span className="text-xs text-gray-400 italic px-2">Protected</span>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(user)}
                        className="p-2 text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors disabled:opacity-50"
                        disabled={loading}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(user)}
                        className="p-2 text-red-700 bg-red-100 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
                        disabled={loading}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{user.userId}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{visiblePasswords[user.id] ? user.password : "•".repeat(user.password.length)}</span>
                    <button
                      type="button"
                      onClick={() => setVisiblePasswords(prev => ({ ...prev, [user.id]: !prev[user.id] }))}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {visiblePasswords[user.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex items-start gap-2">
                    <Layout className="w-4 h-4 text-gray-500 mt-1" />
                    <div className="flex flex-wrap gap-1">
                      {user.pageAccess && user.pageAccess.length > 0 ? (
                        user.pageAccess.map((page, idx) => (
                          <span key={idx} className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded">{page}</span>
                        ))
                      ) : (
                        <span className="text-sm text-gray-500">No pages</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-12 text-center">
              <User className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No users found. Add your first user to get started.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center px-5 py-3 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h3 className="text-base font-semibold text-gray-900">
                {editingUser ? "Edit User" : "Add New User"}
              </h3>
              <button
                onClick={handleCancel}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                disabled={loading}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5">
              {/* Form Grid - 2 columns */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                {/* Serial Number */}
                <div>
                  <label className="block mb-1 text-xs font-medium text-gray-700">Serial No</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 w-3.5 h-3.5 text-gray-400 transform -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={formData.serialNo}
                      readOnly
                      className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md bg-gray-100 text-gray-900"
                    />
                  </div>
                </div>

                {/* User Name */}
                <div>
                  <label className="block mb-1 text-xs font-medium text-gray-700">
                    User Name <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 w-3.5 h-3.5 text-gray-400 transform -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="userName"
                      value={formData.userName}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-600 focus:border-transparent disabled:opacity-50"
                      placeholder="Enter user name"
                      disabled={loading}
                      autoComplete="off"
                    />
                  </div>
                </div>

                {/* User ID */}
                <div>
                  <label className="block mb-1 text-xs font-medium text-gray-700">
                    User ID <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 w-3.5 h-3.5 text-gray-400 transform -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="userId"
                      value={formData.userId}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-600 focus:border-transparent disabled:opacity-50"
                      placeholder="Enter user ID"
                      disabled={loading}
                      autoComplete="off"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block mb-1 text-xs font-medium text-gray-700">
                    Password <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 w-3.5 h-3.5 text-gray-400 transform -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-9 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-600 focus:border-transparent disabled:opacity-50"
                      placeholder="Enter password"
                      disabled={loading}
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={loading}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block mb-1 text-xs font-medium text-gray-700">
                    Role <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 w-3.5 h-3.5 text-gray-400 transform -translate-y-1/2 pointer-events-none" />
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-600 focus:border-transparent appearance-none bg-white disabled:opacity-50"
                      disabled={loading}
                    >
                      <option value="User">User</option>
                      <option value="Admin">Admin</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Status - Only show when editing */}
                {editingUser ? (
                  <div>
                    <label className="block mb-1 text-xs font-medium text-gray-700">Status</label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-1/2 w-3.5 h-3.5 text-gray-400 transform -translate-y-1/2 pointer-events-none" />
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-600 focus:border-transparent appearance-none bg-white disabled:opacity-50"
                        disabled={loading}
                      >
                        <option value="Activated">Activated</option>
                        <option value="Deactivated">Deactivated</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div></div>
                )}
              </div>

              {/* Page Access - Full width with grid layout */}
              <div className="mb-4">
                <label className="block mb-1.5 text-xs font-medium text-gray-700">Page Access</label>
                <div className="border border-gray-300 rounded-md p-3 bg-gray-50">
                  <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                    {pageOptions.map((page) => (
                      <div key={page} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`page-${page}`}
                          checked={formData.pageAccess.includes(page)}
                          onChange={() => handlePageAccessChange(page)}
                          className="w-3.5 h-3.5 text-sky-600 border-gray-300 rounded focus:ring-sky-600"
                          disabled={loading}
                        />
                        <label htmlFor={`page-${page}`} className="ml-2 text-xs text-gray-700 cursor-pointer select-none truncate">
                          {page}
                        </label>
                      </div>
                    ))}
                  </div>
                  {pageOptions.length === 0 && (
                    <p className="text-xs text-gray-500 italic">No pages available</p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md transition-all hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: '#0284c7' }}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {editingUser ? "Update" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl p-6 text-center max-w-sm w-full">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Success!</h3>
            <p className="text-sm text-gray-600">User saved successfully.</p>
            <div className="mt-4 w-full bg-gray-200 rounded-full h-1 overflow-hidden">
              <div className="bg-green-500 h-1" style={{ animation: 'shrink 5s linear forwards' }}></div>
            </div>
            <style>{`
              @keyframes shrink {
                from { width: 100%; }
                to { width: 0%; }
              }
            `}</style>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;