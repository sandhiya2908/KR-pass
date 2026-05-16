// Mock Supabase service for demo purposes
// Replace with real Supabase credentials when ready to connect to database
import AsyncStorage from '@react-native-async-storage/async-storage';
import studentsData from '../data/students.json';
import staffData from '../data/staff.json';

// Storage keys
const REQUESTS_STORAGE_KEY = '@hostelpass_requests';

// Default mock requests
const defaultRequests = [
  {
    id: 'req1',
    student_id: '1',
    student_name: 'Arjun Raghavan',
    roll_number: '2021CSE0452',
    department: 'Computer Science',
    year: '3rd Year',
    reason: 'Weekend Trip - Home',
    type: 'general',
    destination: 'Home',
    departure_date: '2024-10-24T16:00:00Z',
    return_date: '2024-10-26T20:00:00Z',
    status: 'wardenApproved',
    created_at: '2024-10-20T10:00:00Z',
  },
  {
    id: 'req2',
    student_id: '1',
    student_name: 'Arjun Raghavan',
    roll_number: '2021CSE0452',
    department: 'Computer Science',
    year: '3rd Year',
    reason: 'Evening Outing - Market',
    type: 'general',
    destination: 'Local Market',
    departure_date: '2024-10-22T17:00:00Z',
    return_date: '2024-10-22T20:00:00Z',
    status: 'pending',
    created_at: '2024-10-21T15:00:00Z',
  },
  {
    id: 'req3',
    student_id: '2',
    student_name: 'Aditya Vardhan',
    roll_number: '2021CSE0842',
    department: 'Computer Science',
    year: '3rd Year',
    reason: 'Family Emergency - Bangalore',
    type: 'emergency',
    destination: 'Bangalore',
    departure_date: '2024-10-23T10:00:00Z',
    return_date: '2024-10-25T18:00:00Z',
    status: 'staffApproved',
    created_at: '2024-10-22T09:00:00Z',
  },
  {
    id: 'req4',
    student_id: '2',
    student_name: 'Aditya Vardhan',
    roll_number: '2021CSE0842',
    department: 'Computer Science',
    year: '3rd Year',
    reason: 'Weekend Home Visit',
    type: 'general',
    destination: 'Home',
    departure_date: '2024-10-24T14:00:00Z',
    return_date: '2024-10-27T20:00:00Z',
    status: 'staffApproved',
    created_at: '2024-10-22T11:00:00Z',
  },
];

// Persistent requests array
let persistentRequests = [];

// Initialize requests from storage
const initializeRequests = async () => {
  try {
    const storedRequests = await AsyncStorage.getItem(REQUESTS_STORAGE_KEY);
    if (storedRequests) {
      persistentRequests = JSON.parse(storedRequests);
      console.log('Loaded requests from storage:', persistentRequests.length);
    } else {
      persistentRequests = [...defaultRequests];
      await AsyncStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(persistentRequests));
      console.log('Initialized default requests:', persistentRequests.length);
    }
  } catch (error) {
    console.error('Error initializing requests:', error);
    persistentRequests = [...defaultRequests];
  }
};

// Save requests to storage
const saveRequests = async () => {
  try {
    await AsyncStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(persistentRequests));
    console.log('Saved requests to storage:', persistentRequests.length);
  } catch (error) {
    console.error('Error saving requests:', error);
  }
};

const mockUsers = {
  students: studentsData.map(student => ({
    id: student.reg_no,
    name: student.name,
    reg_no: student.reg_no,
    department: student.department,
    year: student.year,
    password: student.password,
  })),
  staff: staffData.map(staff => ({
    id: staff.staff_id,
    name: staff.name,
    staff_id: staff.staff_id,
    department: staff.department,
    year: staff.year,
    password: staff.password,
  })),
  wardens: [
    { id: '4', name: 'Warden Joseph', warden_id: 'WARDEN001', hostel_block: 'Block A', password: 'password123' },
  ],
};

// Mock supabase object with proper chaining
export const supabase = {
  from: (table) => ({
    select: (columns = '*') => {
      const queryBuilder = {
        eq: (column, value) => {
          queryBuilder._filters = queryBuilder._filters || [];
          queryBuilder._filters.push({ column, value });
          return queryBuilder;
        },
        order: (column, options) => {
          queryBuilder._order = { column, ...options };
          return queryBuilder;
        },
        single: () => {
          return new Promise((resolve) => {
            setTimeout(() => {
              let data = null;
              let error = null;
              
              if (table === 'students' || table === 'staff' || table === 'wardens') {
                const users = mockUsers[table] || [];
                data = users.find(user => {
                  // Apply all filters
                  return queryBuilder._filters?.every(filter => {
                    const column = filter.column === 'reg_no' ? 'reg_no' : 
                                  filter.column === 'staff_id' ? 'staff_id' : 
                                  filter.column === 'warden_id' ? 'warden_id' : 
                                  filter.column;
                    return user[column] === filter.value;
                  });
                }) || null;
                
                if (!data) {
                  error = new Error('User not found');
                }
              }
              
              resolve({ data, error });
            }, 500); // Simulate network delay
          });
        },
        then: (resolve) => {
          setTimeout(() => {
            let data = [];
            
            if (table === 'outpass_requests') {
              data = [...persistentRequests];
              
              // Apply filters
              if (queryBuilder._filters) {
                queryBuilder._filters.forEach(filter => {
                  data = data.filter(req => req[filter.column] === filter.value);
                });
              }
              
              // Apply ordering
              if (queryBuilder._order) {
                const { column, ascending = true } = queryBuilder._order;
                data.sort((a, b) => {
                  if (ascending) {
                    return new Date(a[column]) - new Date(b[column]);
                  } else {
                    return new Date(b[column]) - new Date(a[column]);
                  }
                });
              }
            }
            
            resolve({ data, error: null });
          }, 500);
        }
      };
      
      return queryBuilder;
    },
    insert: (data) => ({
      select: () => ({
        then: async (resolve) => {
          setTimeout(async () => {
            const newRequest = { ...data[0], id: `req${Date.now()}`, created_at: new Date().toISOString() };
            persistentRequests.push(newRequest);
            await saveRequests();
            console.log('New request added:', newRequest);
            console.log('Total requests:', persistentRequests.length);
            resolve({ data: [newRequest], error: null });
          }, 500);
        }
      })
    }),
    update: (updateData) => ({
      eq: (column, value) => ({
        select: () => ({
          then: async (resolve) => {
            setTimeout(async () => {
              const request = persistentRequests.find(req => req[column] === value);
              if (request) {
                Object.assign(request, updateData);
                await saveRequests();
                console.log('Request updated:', request);
                resolve({ data: [request], error: null });
              } else {
                resolve({ data: null, error: new Error('Request not found') });
              }
            }, 500);
          }
        })
      })
    })
  })
};

// Login functions
export const loginUser = async (role, identifier, password) => {
  try {
    let table, column;
    
    if (role === 'student') {
      table = 'students';
      column = 'reg_no';
    } else if (role === 'staff') {
      table = 'staff';
      column = 'staff_id';
    } else if (role === 'warden') {
      table = 'wardens';
      column = 'warden_id';
    }

    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq(column, identifier)
      .eq('password', password)
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Verify user for signup
export const verifyUser = async (role, identifier) => {
  try {
    let table, column;
    
    if (role === 'student') {
      table = 'students';
      column = 'reg_no';
    } else if (role === 'staff') {
      table = 'staff';
      column = 'staff_id';
    } else if (role === 'warden') {
      table = 'wardens';
      column = 'warden_id';
    }

    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq(column, identifier)
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Create outpass request
export const createOutpass = async (requestData) => {
  try {
    // Get student info to determine department and year
    const studentInfo = await getStudentById(requestData.student_id);
    
    // Find the appropriate staff member based on student's department and year
    const assignedStaff = await findStaffByDepartmentAndYear(studentInfo.department, studentInfo.year);
    
    // Add staff assignment to request data
    const enrichedRequestData = {
      ...requestData,
      assigned_staff_id: assignedStaff?.staff_id,
      assigned_staff_name: assignedStaff?.name,
    };

    const { data, error } = await supabase
      .from('outpass_requests')
      .insert([enrichedRequestData])
      .select();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get student by ID
export const getStudentById = async (studentId) => {
  try {
    const students = await initializeRequests();
    return studentsData.find(s => s.reg_no === studentId);
  } catch (error) {
    return null;
  }
};

// Find staff by department and year
export const findStaffByDepartmentAndYear = async (department, year) => {
  try {
    // Filter staff by department and year
    const matchingStaff = staffData.filter(staff => 
      staff.department.toLowerCase() === department.toLowerCase() && 
      staff.year === year
    );
    
    // Return the first matching staff (you could implement round-robin or load balancing)
    return matchingStaff[0] || null;
  } catch (error) {
    return null;
  }
};

// Update request status (Mock version)
export const updateStatus = async (requestId, status, remark = null, role = null) => {
  try {
    await initializeRequests();
    
    // Find the request index
    const requestIndex = persistentRequests.findIndex(req => req.id === requestId);
    
    if (requestIndex === -1) {
      return { success: false, error: 'Request not found' };
    }
    
    // Update the request
    let updateData = { status };
    
    if (role === 'staff' && remark) {
      updateData.staff_remark = remark;
    } else if (role === 'warden' && remark) {
      updateData.warden_remark = remark;
    }
    
    // Update in persistent array
    persistentRequests[requestIndex] = {
      ...persistentRequests[requestIndex],
      ...updateData,
      updated_at: new Date().toISOString()
    };
    
    // Save to storage
    await saveRequests();
    
    return { success: true, data: persistentRequests[requestIndex] };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Fetch requests for staff (Updated to show assigned requests)
export const fetchStaffRequests = async (department, year) => {
  try {
    await initializeRequests();
    
    // Get current logged-in staff info
    const currentStaff = staffData.find(staff => 
      staff.department.toLowerCase() === department.toLowerCase() && 
      staff.year === year
    );
    
    if (!currentStaff) {
      return { success: false, error: 'Staff not found for this department and year' };
    }
    
    // Filter requests assigned to this staff
    const assignedRequests = persistentRequests.filter(req => 
      req.assigned_staff_id === currentStaff.staff_id
    );
    
    return { success: true, data: assignedRequests };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Fetch requests for warden (Mock version)
export const fetchWardenRequests = async () => {
  try {
    await initializeRequests();
    
    // Filter requests that are staff approved
    const staffApprovedRequests = persistentRequests.filter(req => req.status === 'staffApproved');
    
    // Transform data to match expected format
    const transformedRequests = staffApprovedRequests.map(req => ({
      ...req,
      student_name: req.student_name,
      roll_number: req.roll_number,
      department: req.department,
      reason: req.reason,
      status: req.status,
    }));
    
    return { success: true, data: transformedRequests };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Fetch student requests
export const fetchStudentRequests = async (studentId) => {
  try {
    const { data, error } = await supabase
      .from('outpass_requests')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get request by ID
export const getRequestById = async (requestId) => {
  try {
    const data = persistentRequests.find(req => req.id === requestId);
    
    if (!data) {
      throw new Error('Request not found');
    }
    
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Initialize the service (call this when app starts)
export const initializeSupabaseService = async () => {
  await initializeRequests();
};
