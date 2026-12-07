import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Filter, IndianRupee, MapPin, RotateCcw, Search } from 'lucide-react';
import { jobsApi } from '../api/services';
import {
  formatCurrencyRange,
  formatDate,
  formatEmploymentType,
  getInitials
} from '../utils/formatters';

export default function JobsPage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: searchParams.get('location') || '',
    category: '',
    employmentType: '',
    minSalary: '',
    experience: '',
    skill: '',
    sortBy: 'createdAt',
    sortDir: 'desc'
  });
  const [categories, setCategories] = useState([]);
  const [pageData, setPageData] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);

  const loadJobs = async (page = 0, currentFilters = filters) => {
    setLoading(true);
    try {
      const params = {
        page,
        size: 9,
        sortBy: currentFilters.sortBy,
        sortDir: currentFilters.sortDir
      };
      if (currentFilters.keyword) params.keyword = currentFilters.keyword;
      if (currentFilters.location) params.location = currentFilters.location;
      if (currentFilters.category) params.category = currentFilters.category;
      if (currentFilters.employmentType) params.employmentType = currentFilters.employmentType;
      if (currentFilters.minSalary) params.minSalary = currentFilters.minSalary;
      if (currentFilters.experience !== '') params.experience = currentFilters.experience;
      if (currentFilters.skill) params.skill = currentFilters.skill;

      const data = await jobsApi.search(params);
      setPageData(data);
    } catch {
      setPageData({ content: [], page: 0, totalPages: 0, totalElements: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    jobsApi.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const kw = searchParams.get('keyword') || '';
    const loc = searchParams.get('location') || '';
    const synced = { ...filters, keyword: kw, location: loc };
    setFilters(synced);
    loadJobs(0, synced);
  }, [searchParams]);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadJobs(0, filters);
  };

  const handleReset = () => {
    const clean = {
      keyword: '',
      location: '',
      category: '',
      employmentType: '',
      minSalary: '',
      experience: '',
      skill: '',
      sortBy: 'createdAt',
      sortDir: 'desc'
    };
    setFilters(clean);
    loadJobs(0, clean);
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Explore Open Roles</h2>
          <p className="text-muted small mb-0">
            Showing <strong>{pageData.totalElements}</strong> active engineering opportunities
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted">Sort by:</span>
          <select
            name="sortBy"
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={filters.sortBy}
            onChange={(e) => {
              const updated = { ...filters, sortBy: e.target.value };
              setFilters(updated);
              loadJobs(0, updated);
            }}
          >
            <option value="createdAt">Newest First</option>
            <option value="maxSalary">Highest Salary</option>
            <option value="minExperience">Experience Level</option>
          </select>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-3">
          <form onSubmit={handleSearch} className="hh-card p-3 p-md-4 sticky-lg-top" style={{ top: '5.2rem' }}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <Filter size={16} className="text-primary" />
              <h6 className="fw-bold mb-0">Filters</h6>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Keyword</label>
              <input
                type="text"
                name="keyword"
                className="form-control form-control-sm"
                placeholder="Title or company"
                value={filters.keyword}
                onChange={handleFilterChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Location</label>
              <input
                type="text"
                name="location"
                className="form-control form-control-sm"
                placeholder="City or Remote"
                value={filters.location}
                onChange={handleFilterChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Skills</label>
              <input
                type="text"
                name="skill"
                className="form-control form-control-sm"
                placeholder="e.g. Spring Boot, React"
                value={filters.skill}
                onChange={handleFilterChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Category</label>
              <select
                name="category"
                className="form-select form-select-sm"
                value={filters.category}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Employment Type</label>
              <select
                name="employmentType"
                className="form-select form-select-sm"
                value={filters.employmentType}
                onChange={handleFilterChange}
              >
                <option value="">All Types</option>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERNSHIP">Internship</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Min Salary (INR)</label>
              <input
                type="number"
                name="minSalary"
                className="form-control form-control-sm"
                placeholder="e.g. 600000"
                value={filters.minSalary}
                onChange={handleFilterChange}
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold">Your Experience (Yrs)</label>
              <input
                type="number"
                name="experience"
                min="0"
                className="form-control form-control-sm"
                placeholder="e.g. 2"
                value={filters.experience}
                onChange={handleFilterChange}
              />
            </div>

            <div className="d-grid gap-2">
              <button type="submit" className="btn btn-primary btn-sm">
                Apply Filters
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center justify-content-center gap-1"
                onClick={handleReset}
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>
          </form>
        </div>

        <div className="col-lg-9">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : pageData.content.length === 0 ? (
            <div className="hh-card p-5 text-center text-muted">
              <Search size={32} className="mb-2 text-primary" />
              <h5 className="fw-bold">No matching jobs found</h5>
              <p className="small mb-0">Try adjusting your filters or clearing search keywords.</p>
            </div>
          ) : (
            <>
              <div className="row g-3">
                {pageData.content.map((job) => (
                  <div className="col-md-6" key={job.id}>
                    <div className="hh-card hh-card-hover p-4 h-100 d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                        <div className="d-flex align-items-center gap-3">
                          <span className="hh-company-avatar">{getInitials(job.companyName)}</span>
                          <div>
                            <h5 className="fw-bold mb-0">{job.title}</h5>
                            <div className="small text-muted">{job.companyName}</div>
                          </div>
                        </div>
                        <span className="hh-badge hh-badge-primary">
                          {formatEmploymentType(job.employmentType)}
                        </span>
                      </div>

                      <div className="d-flex flex-wrap gap-3 small text-muted mb-3">
                        <span className="d-inline-flex align-items-center gap-1">
                          <MapPin size={13} />
                          {job.location}
                        </span>
                        <span className="d-inline-flex align-items-center gap-1">
                          <Clock size={13} />
                          {job.minExperience}-{job.maxExperience} yrs
                        </span>
                        <span className="hh-badge hh-badge-neutral py-0">{job.category}</span>
                      </div>

                      <p className="small text-muted flex-grow-1 mb-3">
                        {job.description?.slice(0, 115)}...
                      </p>

                      <div className="d-flex flex-wrap gap-1 mb-3">
                        {job.requiredSkills
                          ?.split(',')
                          .slice(0, 4)
                          .map((sk, i) => (
                            <span key={i} className="hh-skill-badge">
                              {sk.trim()}
                            </span>
                          ))}
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                        <div>
                          <div className="small fw-semibold d-inline-flex align-items-center gap-1">
                            <IndianRupee size={13} />
                            {formatCurrencyRange(job.minSalary, job.maxSalary)}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            Ends {formatDate(job.expirationDate)}
                          </div>
                        </div>
                        <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm px-3">
                          View &amp; Apply
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {pageData.totalPages > 1 && (
                <nav className="mt-4 d-flex justify-content-center">
                  <ul className="pagination pagination-sm">
                    <li className={`page-item ${pageData.page === 0 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => loadJobs(pageData.page - 1)}>
                        Previous
                      </button>
                    </li>
                    {Array.from({ length: pageData.totalPages }, (_, i) => (
                      <li key={i} className={`page-item ${pageData.page === i ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => loadJobs(i)}>
                          {i + 1}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item ${pageData.last ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => loadJobs(pageData.page + 1)}>
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
