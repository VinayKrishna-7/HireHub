const STORAGE_KEY = 'hirehub_local_store_v2';

function createSeedDb() {
  const now = new Date().toISOString();
  const futureDate = new Date(Date.now() + 45 * 86400000).toISOString().split('T')[0];

  return {
    nextId: 100,
    users: [],
    seekerProfiles: [],
    recruiterProfiles: [],
    resumes: [],
    jobs: [
      {
        id: 1,
        title: 'Java Full Stack Developer',
        category: 'Software Engineering',
        description:
          'Design and build scalable microservices using Java 17, Spring Boot 3, JPA/Hibernate, and modern React frontends.',
        requiredSkills: 'Java, Spring Boot, React, MySQL, JWT, Docker',
        location: 'Bengaluru',
        employmentType: 'FULL_TIME',
        minSalary: 900000,
        maxSalary: 1600000,
        minExperience: 1,
        maxExperience: 4,
        expirationDate: futureDate,
        status: 'OPEN',
        companyId: 1,
        companyName: 'TechNova Systems',
        companyLocation: 'Bengaluru, India',
        companyIndustry: 'Cloud & Enterprise Software',
        companyWebsite: 'https://technovasystems.in',
        recruiterId: null,
        recruiterName: 'TechNova Hiring Team',
        createdAt: now
      },
      {
        id: 2,
        title: 'Backend Java Engineer',
        category: 'Backend Development',
        description:
          'Develop high-throughput RESTful APIs, optimize SQL queries in MySQL 8, and maintain CI/CD Docker pipelines.',
        requiredSkills: 'Java 17, Spring Boot, Spring Security, MySQL, JUnit, Mockito',
        location: 'Remote',
        employmentType: 'REMOTE',
        minSalary: 1000000,
        maxSalary: 1800000,
        minExperience: 2,
        maxExperience: 5,
        expirationDate: futureDate,
        status: 'OPEN',
        companyId: 1,
        companyName: 'TechNova Systems',
        companyLocation: 'Bengaluru, India',
        companyIndustry: 'Cloud & Enterprise Software',
        companyWebsite: 'https://technovasystems.in',
        recruiterId: null,
        recruiterName: 'TechNova Hiring Team',
        createdAt: now
      },
      {
        id: 3,
        title: 'React Frontend Engineer',
        category: 'Frontend Development',
        description:
          'Build responsive, accessible dashboards and candidate portals with React, React Router, Axios, and Bootstrap.',
        requiredSkills: 'React, JavaScript, HTML5, CSS3, Bootstrap, Axios',
        location: 'Hyderabad',
        employmentType: 'FULL_TIME',
        minSalary: 700000,
        maxSalary: 1300000,
        minExperience: 1,
        maxExperience: 3,
        expirationDate: futureDate,
        status: 'OPEN',
        companyId: 1,
        companyName: 'TechNova Systems',
        companyLocation: 'Bengaluru, India',
        companyIndustry: 'Cloud & Enterprise Software',
        companyWebsite: 'https://technovasystems.in',
        recruiterId: null,
        recruiterName: 'TechNova Hiring Team',
        createdAt: now
      },
      {
        id: 4,
        title: 'Software Engineering Intern',
        category: 'Internship',
        description:
          'Work alongside senior Java & React engineers on real production features, unit tests, and API integrations.',
        requiredSkills: 'Java, Spring Boot, React, Git, SQL',
        location: 'Pune',
        employmentType: 'INTERNSHIP',
        minSalary: 300000,
        maxSalary: 450000,
        minExperience: 0,
        maxExperience: 1,
        expirationDate: futureDate,
        status: 'OPEN',
        companyId: 1,
        companyName: 'TechNova Systems',
        companyLocation: 'Bengaluru, India',
        companyIndustry: 'Cloud & Enterprise Software',
        companyWebsite: 'https://technovasystems.in',
        recruiterId: null,
        recruiterName: 'TechNova Hiring Team',
        createdAt: now
      }
    ],
    applications: [],
    interviews: [],
    notifications: [],
    resetTokens: {}
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedDb();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    return createSeedDb();
  }
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function apiError(status, message) {
  const err = new Error(message);
  err.response = { status, data: { status, message } };
  return err;
}

function ok(data, status = 200) {
  return { data, status, statusText: 'OK', headers: {} };
}

function makeToken(user) {
  return `local-jwt.${btoa(JSON.stringify({ userId: user.id, email: user.email, role: user.role }))}`;
}

function getCurrentUser(db, config) {
  const auth = config.headers?.Authorization || config.headers?.authorization || '';
  const token = auth.replace('Bearer ', '').trim();
  if (!token.startsWith('local-jwt.')) {
    const saved = localStorage.getItem('hirehub_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      const user = db.users.find((u) => u.email === parsed.email);
      if (user) return user;
    }
    throw apiError(401, 'Authentication required');
  }
  try {
    const payload = JSON.parse(atob(token.slice('local-jwt.'.length)));
    const user = db.users.find((u) => u.id === payload.userId);
    if (!user) throw apiError(401, 'Session expired');
    return user;
  } catch {
    throw apiError(401, 'Invalid session token');
  }
}

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function formatTs() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function enrichJob(db, job) {
  const applicantCount = db.applications.filter((a) => a.jobId === job.id).length;
  return { ...job, applicantCount };
}

function enrichApplication(db, app) {
  const job = db.jobs.find((j) => j.id === app.jobId) || {};
  const seeker = db.seekerProfiles.find((s) => s.id === app.jobSeekerId) || {};
  const resume = app.resumeId ? db.resumes.find((r) => r.id === app.resumeId) : null;
  const interviews = db.interviews.filter((iv) => iv.applicationId === app.id);

  return {
    ...app,
    jobTitle: job.title,
    jobLocation: job.location,
    companyName: job.companyName,
    candidateName: seeker.fullName,
    candidateEmail: seeker.email,
    candidateHeadline: seeker.headline,
    candidateSkills: seeker.skills,
    candidateExperienceYears: seeker.experienceYears,
    resumeFileName: resume?.fileName || null,
    interviews
  };
}

export async function handleOfflineRequest(config) {
  const db = loadDb();
  const method = (config.method || 'get').toUpperCase();
  const rawUrl = config.url || '';
  const path = rawUrl.split('?')[0];
  const params = config.params || {};
  const body = parseBody(config.data);

  // AUTH
  if (method === 'POST' && path === '/auth/login') {
    const email = (body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email === email && u.password === body.password);
    if (!user) throw apiError(401, 'Invalid email or password');
    if (!user.active) throw apiError(400, 'Your account has been deactivated. Contact support.');
    return ok({
      token: makeToken(user),
      tokenType: 'Bearer',
      userId: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    });
  }

  if (method === 'POST' && path === '/auth/register') {
    const email = (body.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email === email)) {
      throw apiError(409, `An account with email ${email} already exists`);
    }
    const role = body.role === 'RECRUITER' ? 'ROLE_RECRUITER' : 'ROLE_JOB_SEEKER';
    const userId = ++db.nextId;
    const now = new Date().toISOString();
    const user = {
      id: userId,
      fullName: (body.fullName || '').trim(),
      email,
      password: body.password,
      phone: body.phone || '',
      role,
      active: true,
      recruiterVerified: role === 'ROLE_RECRUITER' ? true : null,
      companyName: body.companyName || null,
      createdAt: now
    };
    db.users.push(user);

    if (role === 'ROLE_JOB_SEEKER') {
      db.seekerProfiles.push({
        id: ++db.nextId,
        userId,
        fullName: user.fullName,
        email,
        phone: user.phone,
        headline: '',
        summary: '',
        location: '',
        skills: '',
        experienceYears: 0,
        education: '',
        linkedinUrl: '',
        githubUrl: '',
        expectedSalary: null
      });
    } else {
      db.recruiterProfiles.push({
        id: ++db.nextId,
        userId,
        fullName: user.fullName,
        email,
        phone: user.phone,
        designation: '',
        department: '',
        verified: true,
        companyId: ++db.nextId,
        companyName: (body.companyName || 'My Company').trim(),
        companyIndustry: '',
        companyWebsite: '',
        companyLocation: '',
        companySize: '',
        companyDescription: ''
      });
    }
    saveDb(db);
    return ok(
      {
        token: makeToken(user),
        tokenType: 'Bearer',
        userId: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      },
      201
    );
  }

  if (method === 'POST' && path === '/auth/forgot-password') {
    const email = (body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email === email);
    if (!user) throw apiError(404, `No account found with email: ${email}`);
    const token = `reset-${Math.random().toString(36).slice(2, 10)}`;
    db.resetTokens[token] = user.id;
    saveDb(db);
    return ok({ success: true, message: 'Password reset token generated', data: { resetToken: token } });
  }

  if (method === 'POST' && path === '/auth/reset-password') {
    const userId = db.resetTokens[body.token];
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw apiError(400, 'Invalid or expired password reset token');
    user.password = body.newPassword;
    delete db.resetTokens[body.token];
    saveDb(db);
    return ok({ success: true, message: 'Password has been reset successfully' });
  }

  if (method === 'GET' && path === '/auth/me') {
    const user = getCurrentUser(db, config);
    return ok(user);
  }

  // PUBLIC JOBS
  if (method === 'GET' && path === '/jobs/categories') {
    const cats = [...new Set(db.jobs.map((j) => j.category))].sort();
    return ok(cats);
  }

  if (method === 'GET' && path === '/jobs') {
    let list = db.jobs.filter((j) => j.status === 'OPEN');
    if (params.keyword) {
      const kw = params.keyword.toLowerCase();
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(kw) ||
          j.description.toLowerCase().includes(kw) ||
          j.requiredSkills.toLowerCase().includes(kw) ||
          j.companyName.toLowerCase().includes(kw)
      );
    }
    if (params.location) {
      const loc = params.location.toLowerCase();
      list = list.filter((j) => j.location.toLowerCase().includes(loc));
    }
    if (params.category) {
      list = list.filter((j) => j.category.toLowerCase() === params.category.toLowerCase());
    }
    if (params.employmentType) {
      list = list.filter((j) => j.employmentType === params.employmentType);
    }
    if (params.minSalary) {
      const minSal = Number(params.minSalary);
      list = list.filter((j) => (j.maxSalary || j.minSalary || 0) >= minSal);
    }
    if (params.experience !== undefined && params.experience !== '') {
      const exp = Number(params.experience);
      list = list.filter((j) => j.minExperience <= exp && j.maxExperience >= exp);
    }
    if (params.skill) {
      const sk = params.skill.toLowerCase();
      list = list.filter((j) => j.requiredSkills.toLowerCase().includes(sk));
    }
    const sortBy = params.sortBy || 'createdAt';
    const dir = params.sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (a[sortBy] < b[sortBy]) return -1 * dir;
      if (a[sortBy] > b[sortBy]) return 1 * dir;
      return 0;
    });
    const page = Number(params.page || 0);
    const size = Number(params.size || 9);
    const totalElements = list.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    const sliced = list.slice(page * size, page * size + size).map((j) => enrichJob(db, j));
    return ok({
      content: sliced,
      page,
      size,
      totalElements,
      totalPages,
      last: page >= totalPages - 1
    });
  }

  if (method === 'GET' && /^\/jobs\/\d+$/.test(path)) {
    const id = Number(path.split('/')[2]);
    const job = db.jobs.find((j) => j.id === id);
    if (!job) throw apiError(404, 'Job not found');
    return ok(enrichJob(db, job));
  }

  // SEEKER
  if (path.startsWith('/seeker')) {
    const user = getCurrentUser(db, config);
    if (user.role !== 'ROLE_JOB_SEEKER') throw apiError(403, 'Access denied');
    const profile = db.seekerProfiles.find((s) => s.userId === user.id);

    if (method === 'GET' && path === '/seeker/profile') {
      const resumes = db.resumes.filter((r) => r.jobSeekerId === profile.id);
      return ok({ ...profile, resumes });
    }

    if (method === 'PUT' && path === '/seeker/profile') {
      Object.assign(profile, {
        headline: body.headline ?? profile.headline,
        summary: body.summary ?? profile.summary,
        location: body.location ?? profile.location,
        skills: body.skills ?? profile.skills,
        experienceYears: body.experienceYears ?? profile.experienceYears,
        education: body.education ?? profile.education,
        linkedinUrl: body.linkedinUrl ?? profile.linkedinUrl,
        githubUrl: body.githubUrl ?? profile.githubUrl,
        expectedSalary: body.expectedSalary ?? profile.expectedSalary,
        phone: body.phone ?? profile.phone
      });
      user.phone = profile.phone;
      saveDb(db);
      const resumes = db.resumes.filter((r) => r.jobSeekerId === profile.id);
      return ok({ ...profile, resumes });
    }

    if (method === 'GET' && path === '/seeker/resumes') {
      return ok(db.resumes.filter((r) => r.jobSeekerId === profile.id));
    }

    if (method === 'POST' && path === '/seeker/resumes') {
      const file = config.data instanceof FormData ? config.data.get('file') : null;
      const fileName = file?.name || 'resume.pdf';
      if (!fileName.toLowerCase().endsWith('.pdf')) {
        throw apiError(400, 'Only PDF resumes are allowed');
      }
      db.resumes
        .filter((r) => r.jobSeekerId === profile.id)
        .forEach((r) => {
          r.primaryResume = false;
        });
      const resume = {
        id: ++db.nextId,
        jobSeekerId: profile.id,
        fileName,
        contentType: 'application/pdf',
        fileSize: file?.size || 24500,
        primaryResume: true,
        uploadedAt: new Date().toISOString()
      };
      db.resumes.unshift(resume);
      saveDb(db);
      return ok(resume, 201);
    }

    if (method === 'GET' && /^\/seeker\/resumes\/\d+\/download$/.test(path)) {
      return ok(new Blob(['%PDF-1.4 HireHub Resume PDF'], { type: 'application/pdf' }));
    }

    if (method === 'DELETE' && /^\/seeker\/resumes\/\d+$/.test(path)) {
      const id = Number(path.split('/')[3]);
      db.resumes = db.resumes.filter((r) => !(r.id === id && r.jobSeekerId === profile.id));
      db.applications.forEach((a) => {
        if (a.resumeId === id) a.resumeId = null;
      });
      saveDb(db);
      return ok({ success: true, message: 'Resume deleted' });
    }
  }

  // APPLICATIONS
  if (path.startsWith('/applications')) {
    const user = getCurrentUser(db, config);
    if (user.role !== 'ROLE_JOB_SEEKER') throw apiError(403, 'Access denied');
    const profile = db.seekerProfiles.find((s) => s.userId === user.id);

    if (method === 'POST' && path === '/applications') {
      const job = db.jobs.find((j) => j.id === Number(body.jobId));
      if (!job || job.status !== 'OPEN') throw apiError(400, 'This job is no longer accepting applications');
      if (db.applications.some((a) => a.jobId === job.id && a.jobSeekerId === profile.id)) {
        throw apiError(409, 'You have already applied for this job');
      }
      const app = {
        id: ++db.nextId,
        jobId: job.id,
        jobSeekerId: profile.id,
        resumeId: body.resumeId ? Number(body.resumeId) : null,
        coverLetter: body.coverLetter || '',
        status: 'APPLIED',
        recruiterNotes: '',
        statusHistory: `APPLIED at ${formatTs()}`,
        appliedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.applications.unshift(app);
      const recruiter = db.recruiterProfiles.find((r) => r.id === job.recruiterId);
      if (recruiter) {
        db.notifications.unshift({
          id: ++db.nextId,
          userId: recruiter.userId,
          title: 'New Candidate Application',
          message: `${user.fullName} applied for ${job.title}`,
          type: 'APPLICATION_SUBMITTED',
          read: false,
          createdAt: new Date().toISOString()
        });
      }
      saveDb(db);
      return ok(enrichApplication(db, app), 201);
    }

    if (method === 'GET' && path === '/applications/my') {
      const apps = db.applications
        .filter((a) => a.jobSeekerId === profile.id)
        .map((a) => enrichApplication(db, a));
      return ok({
        content: apps,
        page: 0,
        size: apps.length || 10,
        totalElements: apps.length,
        totalPages: 1,
        last: true
      });
    }

    if (method === 'PATCH' && /^\/applications\/\d+\/withdraw$/.test(path)) {
      const id = Number(path.split('/')[2]);
      const app = db.applications.find((a) => a.id === id && a.jobSeekerId === profile.id);
      if (!app) throw apiError(404, 'Application not found');
      app.status = 'WITHDRAWN';
      app.statusHistory = `${app.statusHistory} | WITHDRAWN at ${formatTs()}`;
      app.updatedAt = new Date().toISOString();
      saveDb(db);
      return ok(enrichApplication(db, app));
    }
  }

  // RECRUITER
  if (path.startsWith('/recruiter')) {
    const user = getCurrentUser(db, config);
    if (user.role !== 'ROLE_RECRUITER') throw apiError(403, 'Access denied');
    const rec = db.recruiterProfiles.find((r) => r.userId === user.id);

    if (method === 'GET' && path === '/recruiter/profile') {
      return ok(rec);
    }

    if (method === 'PUT' && path === '/recruiter/profile') {
      Object.assign(rec, body);
      saveDb(db);
      return ok(rec);
    }

    if (method === 'GET' && path === '/recruiter/jobs') {
      const list = db.jobs.filter((j) => j.recruiterId === rec.id).map((j) => enrichJob(db, j));
      return ok({ content: list, page: 0, size: 50, totalElements: list.length, totalPages: 1, last: true });
    }

    if (method === 'POST' && path === '/recruiter/jobs') {
      const job = {
        id: ++db.nextId,
        ...body,
        status: 'OPEN',
        companyId: rec.companyId,
        companyName: rec.companyName,
        companyLocation: rec.companyLocation || body.location,
        companyIndustry: rec.companyIndustry,
        companyWebsite: rec.companyWebsite,
        recruiterId: rec.id,
        recruiterName: user.fullName,
        createdAt: new Date().toISOString()
      };
      db.jobs.unshift(job);
      saveDb(db);
      return ok(enrichJob(db, job), 201);
    }

    if (method === 'PUT' && /^\/recruiter\/jobs\/\d+$/.test(path)) {
      const id = Number(path.split('/')[3]);
      const job = db.jobs.find((j) => j.id === id && j.recruiterId === rec.id);
      if (!job) throw apiError(404, 'Job not found');
      Object.assign(job, body);
      saveDb(db);
      return ok(enrichJob(db, job));
    }

    if (method === 'DELETE' && /^\/recruiter\/jobs\/\d+$/.test(path)) {
      const id = Number(path.split('/')[3]);
      db.jobs = db.jobs.filter((j) => !(j.id === id && j.recruiterId === rec.id));
      db.applications = db.applications.filter((a) => a.jobId !== id);
      saveDb(db);
      return ok({ success: true, message: 'Job deleted' });
    }

    if (method === 'GET' && path === '/recruiter/applicants') {
      const myJobIds = new Set(db.jobs.filter((j) => j.recruiterId === rec.id).map((j) => j.id));
      const apps = db.applications.filter((a) => myJobIds.has(a.jobId)).map((a) => enrichApplication(db, a));
      return ok(apps);
    }

    if (method === 'PATCH' && /^\/recruiter\/applications\/\d+\/status$/.test(path)) {
      const appId = Number(path.split('/')[3]);
      const app = db.applications.find((a) => a.id === appId);
      if (!app) throw apiError(404, 'Application not found');
      app.status = body.status;
      if (body.notes) app.recruiterNotes = body.notes;
      app.statusHistory = `${app.statusHistory} | ${body.status} at ${formatTs()}`;
      app.updatedAt = new Date().toISOString();
      const seeker = db.seekerProfiles.find((s) => s.id === app.jobSeekerId);
      const job = db.jobs.find((j) => j.id === app.jobId);
      if (seeker && job) {
        db.notifications.unshift({
          id: ++db.nextId,
          userId: seeker.userId,
          title: 'Application Status Updated',
          message: `Your application for ${job.title} is now ${body.status}`,
          type: 'APPLICATION_STATUS_UPDATED',
          read: false,
          createdAt: new Date().toISOString()
        });
      }
      saveDb(db);
      return ok(enrichApplication(db, app));
    }

    if (method === 'POST' && path === '/recruiter/interviews') {
      const app = db.applications.find((a) => a.id === Number(body.applicationId));
      if (!app) throw apiError(404, 'Application not found');
      const job = db.jobs.find((j) => j.id === app.jobId);
      const seeker = db.seekerProfiles.find((s) => s.id === app.jobSeekerId);
      const interview = {
        id: ++db.nextId,
        applicationId: app.id,
        jobTitle: job?.title || '',
        companyName: job?.companyName || '',
        candidateName: seeker?.fullName || '',
        scheduledAt: body.scheduledAt,
        interviewMode: body.interviewMode,
        meetingLinkOrLocation: body.meetingLinkOrLocation,
        interviewerName: body.interviewerName || '',
        notes: body.notes || '',
        status: 'SCHEDULED'
      };
      db.interviews.push(interview);
      app.status = 'INTERVIEW_SCHEDULED';
      app.statusHistory = `${app.statusHistory} | INTERVIEW_SCHEDULED at ${formatTs()}`;
      if (seeker && job) {
        db.notifications.unshift({
          id: ++db.nextId,
          userId: seeker.userId,
          title: 'Interview Scheduled',
          message: `Interview for ${job.title} scheduled`,
          type: 'INTERVIEW_SCHEDULED',
          read: false,
          createdAt: new Date().toISOString()
        });
      }
      saveDb(db);
      return ok(interview, 201);
    }

    if (method === 'GET' && path === '/recruiter/interviews') {
      return ok(db.interviews);
    }

    if (method === 'GET' && /^\/recruiter\/resumes\/\d+\/download$/.test(path)) {
      return ok(new Blob(['%PDF-1.4 HireHub Candidate Resume PDF'], { type: 'application/pdf' }));
    }
  }

  // NOTIFICATIONS
  if (path.startsWith('/notifications')) {
    const user = getCurrentUser(db, config);
    if (method === 'GET' && path === '/notifications') {
      return ok(db.notifications.filter((n) => n.userId === user.id));
    }
    if (method === 'GET' && path === '/notifications/unread-count') {
      const unreadCount = db.notifications.filter((n) => n.userId === user.id && !n.read).length;
      return ok({ unreadCount });
    }
    if (method === 'PATCH' && /^\/notifications\/\d+\/read$/.test(path)) {
      const id = Number(path.split('/')[2]);
      const n = db.notifications.find((item) => item.id === id && item.userId === user.id);
      if (n) n.read = true;
      saveDb(db);
      return ok(n);
    }
    if (method === 'PATCH' && path === '/notifications/read-all') {
      db.notifications.filter((n) => n.userId === user.id).forEach((n) => {
        n.read = true;
      });
      saveDb(db);
      return ok({ success: true, message: 'All marked read' });
    }
  }

  // ADMIN
  if (path.startsWith('/admin')) {
    const user = getCurrentUser(db, config);
    if (user.role !== 'ROLE_ADMIN') throw apiError(403, 'Access denied');

    if (method === 'GET' && path === '/admin/stats') {
      return ok({
        totalUsers: db.users.length,
        totalJobSeekers: db.users.filter((u) => u.role === 'ROLE_JOB_SEEKER').length,
        totalRecruiters: db.users.filter((u) => u.role === 'ROLE_RECRUITER').length,
        totalCompanies: new Set(db.recruiterProfiles.map((r) => r.companyName).filter(Boolean)).size,
        totalJobs: db.jobs.length,
        openJobs: db.jobs.filter((j) => j.status === 'OPEN').length,
        totalApplications: db.applications.length,
        shortlistedApplications: db.applications.filter((a) => a.status === 'SHORTLISTED').length,
        scheduledInterviews: db.interviews.length
      });
    }
    if (method === 'GET' && path === '/admin/users') {
      return ok(db.users);
    }
    if (method === 'PATCH' && /^\/admin\/users\/\d+\/toggle-active$/.test(path)) {
      const uid = Number(path.split('/')[3]);
      const target = db.users.find((u) => u.id === uid);
      if (!target) throw apiError(404, 'User not found');
      if (target.role === 'ROLE_ADMIN') throw apiError(400, 'Administrator accounts cannot be deactivated');
      target.active = !target.active;
      saveDb(db);
      return ok(target);
    }
    if (method === 'PATCH' && /^\/admin\/recruiters\/\d+\/toggle-verify$/.test(path)) {
      const uid = Number(path.split('/')[3]);
      const target = db.users.find((u) => u.id === uid);
      const rec = db.recruiterProfiles.find((r) => r.userId === uid);
      if (!target || !rec) throw apiError(404, 'Recruiter not found');
      rec.verified = !rec.verified;
      target.recruiterVerified = rec.verified;
      saveDb(db);
      return ok(target);
    }
    if (method === 'GET' && path === '/admin/jobs') {
      return ok(db.jobs.map((j) => enrichJob(db, j)));
    }
    if (method === 'DELETE' && /^\/admin\/jobs\/\d+$/.test(path)) {
      const jobId = Number(path.split('/')[3]);
      db.jobs = db.jobs.filter((j) => j.id !== jobId);
      db.applications = db.applications.filter((a) => a.jobId !== jobId);
      saveDb(db);
      return ok({ success: true, message: 'Job removed by admin' });
    }
  }

  throw apiError(404, `Endpoint not implemented: ${method} ${path}`);
}
