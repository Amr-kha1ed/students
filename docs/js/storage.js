/**
 * Storage Module - Handles all persistence.
 *
 * Every method is async and returns a Promise, even though the current
 * implementation is backed by localStorage (which is synchronous). This
 * keeps every call site written as `await Storage.x()`, so swapping the
 * body of these methods for real `fetch()` calls later won't require any
 * changes outside this file.
 */
const Storage = {
  KEYS: {
    STUDENTS: 'gps_students',
    CURRENT_USER: 'gps_current_user',
    PROJECTS: 'gps_projects',
    REG_STATUS: 'gps_reg_status'
  },

  async get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Storage get error:', e);
      return null;
    }
  },

  async set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage set error:', e);
      return false;
    }
  },

  async remove(key) {
    localStorage.removeItem(key);
  },

  // Student operations
  async getStudents() {
    return (await this.get(this.KEYS.STUDENTS)) || [];
  },

  async saveStudent(student) {
    const students = await this.getStudents();
    student.id = Date.now().toString();
    student.createdAt = new Date().toISOString();
    students.push(student);
    await this.set(this.KEYS.STUDENTS, students);
    return student;
  },

  async getStudentByFacultyId(facultyId) {
    const students = await this.getStudents();
    return students.find(s => s.facultyId === facultyId) || null;
  },

  async getStudentByNationalId(nationalId) {
    const students = await this.getStudents();
    return students.find(s => s.nationalId === nationalId) || null;
  },

  // Session operations
  async setCurrentUser(user) {
    return this.set(this.KEYS.CURRENT_USER, user);
  },

  async getCurrentUser() {
    return this.get(this.KEYS.CURRENT_USER);
  },

  async clearCurrentUser() {
    return this.remove(this.KEYS.CURRENT_USER);
  },

  // Project operations
  async getProjects() {
    return (await this.get(this.KEYS.PROJECTS)) || [];
  },

  async saveProject(project) {
    const projects = await this.getProjects();
    project.id = Date.now().toString();
    project.createdAt = new Date().toISOString();
    // Newly submitted/edited projects always start awaiting review; only
    // faculty/staff (outside this student-facing app) can move them to
    // Approved/Rejected. A real backend will assign id/createdAt/status
    // itself, so this block goes away once saveProject calls the API.
    project.status = 'Pending Review';
    project.teamNumber = projects.length + 1;
    projects.push(project);
    await this.set(this.KEYS.PROJECTS, projects);
    return project;
  },

  async getProjectByStudentId(studentId) {
    const projects = await this.getProjects();
    return projects.find(p => p.studentId === studentId) || null;
  },

  async getProjectById(projectId) {
    const projects = await this.getProjects();
    return projects.find(p => p.id === projectId) || null;
  },

  async updateProject(projectId, updates) {
    const projects = await this.getProjects();
    const index = projects.findIndex(p => p.id === projectId);
    if (index === -1) return null;

    const updated = {
      ...projects[index],
      ...updates,
      id: projects[index].id,
      createdAt: projects[index].createdAt,
      teamNumber: projects[index].teamNumber,
      // Editing project details resubmits it for review.
      status: 'Pending Review',
      updatedAt: new Date().toISOString()
    };

    projects[index] = updated;
    await this.set(this.KEYS.PROJECTS, projects);
    return updated;
  },

  async getRegistrationStatus() {
    const status = await this.get(this.KEYS.REG_STATUS);
    return status !== null ? status : true; // default open
  },

  async setRegistrationStatus(status) {
    return this.set(this.KEYS.REG_STATUS, status);
  },

  async initSampleData() {
    // Only init if no students exist
    if ((await this.getStudents()).length > 0) return;

    const sampleStudents = [
      {
        id: '1',
        fullName: 'Ahmed Mohamed Ali',
        facultyId: '20210001000012',
        nationalId: '30101011234567',
        phone: '01012345678',
        academicYear: '2024/2025',
        department: 'CS',
        password: '20210001000012',
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        fullName: 'Sara Ibrahim',
        facultyId: '20210002000034',
        nationalId: '30201011234568',
        phone: '01112345678',
        academicYear: '2024/2025',
        department: 'CS',
        password: '20210002000034',
        createdAt: new Date().toISOString()
      }
    ];

    await this.set(this.KEYS.STUDENTS, sampleStudents);

    // Sample project
    const sampleProjects = [
      {
        id: '1',
        studentId: '2',
        teamNumber: 1,
        title: 'Smart Library Management System',
        projectNameAr: 'نظام إدارة المكتبات الذكي',
        projectNameEn: 'Smart Library Management System',
        idea: 'A system that aims to manage university and public libraries using artificial intelligence',
        problem: 'Difficulty tracking books and managing borrowing manually',
        objectives: 'Develop an integrated library management system and provide a smooth user experience',
        contribution: 'Reduce the time spent on library management by 70%',
        supervisor: 'Dr. Ahmed Mohamed',
        assistantSupervisor: 'Eng. Hebatullah Kareem',
        department: 'CS',
        academicYear: '2024/2025',
        regulation: 'Credit Hours',
        status: 'Pending Review',
        leader: {
          name: 'Sara Ibrahim',
          phone: '01112345678',
          role: 'Full Stack Developer',
          studentCode: '20210002000034',
          isLeader: true
        },
        members: [
          { name: 'Sara Ibrahim', phone: '01112345678', role: 'Full Stack Developer', studentCode: '20210002000034', isLeader: true },
          { name: 'Mohamed Hassan', phone: '01212345678', role: 'Backend Developer', studentCode: '20210003000056' },
          { name: 'Fatma Ali', phone: '01312345678', role: 'Frontend Developer', studentCode: '20210004000078' }
        ],
        createdAt: '2024-05-19T14:20:00.000Z'
      }
    ];

    await this.set(this.KEYS.PROJECTS, sampleProjects);
  }
};