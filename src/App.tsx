import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'https://companies-api-backend-production.up.railway.app/api';


interface Filters {
  search: string;
  industry: string;
  location: string;
  minEmployees: string;
  maxEmployees: string;
}

interface Company {
  _id: string;
  name: string;
  industry: string;
  location: string;
  employeeCount: number;
  founded: string;
  revenue?: number;
  website?: string;
}

const App: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({
    search: '',
    industry: '',
    location: '',
    minEmployees: '',
    maxEmployees: ''
  });

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        const value = (filters as any)[key];
        if (value) params.append(key, value);
      });
      const response = await axios.get(`${API_BASE_URL}/companies?${params}`);
      setCompanies(response.data.data);
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const seedData = async () => {
    try {
      await axios.get(`${API_BASE_URL}/companies/seed`);
      fetchCompanies();
    } catch (error) {
      console.error('Error seeding data:', error);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleFilterChange = (key: keyof Filters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSearch = () => fetchCompanies();

  const handleReset = () => {
    setFilters({
      search: '',
      industry: '',
      location: '',
      minEmployees: '',
      maxEmployees: ''
    });
    setTimeout(fetchCompanies, 0);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Companies Directory</h1>
        <button onClick={seedData} className="seed-btn">Seed Sample Data</button>
      </header>

      <div className="filters-container">
        <h2>Filters</h2>
        <div className="filters-grid">
          <input
            type="text"
            placeholder="Search by name, industry, location..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <select
            value={filters.industry}
            onChange={(e) => handleFilterChange('industry', e.target.value)}
          >
            <option value="">All Industries</option>
            <option value="Technology">Technology</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Education">Education</option>
            <option value="Finance">Finance</option>
            <option value="Retail">Retail</option>
          </select>
          <input
            type="text"
            placeholder="Location"
            value={filters.location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
          />
          <input
            type="number"
            placeholder="Min Employees"
            value={filters.minEmployees}
            onChange={(e) => handleFilterChange('minEmployees', e.target.value)}
          />
          <input
            type="number"
            placeholder="Max Employees"
            value={filters.maxEmployees}
            onChange={(e) => handleFilterChange('maxEmployees', e.target.value)}
          />
        </div>

        <div className="filter-actions">
          <button onClick={handleSearch} className="search-btn">Search</button>
          <button onClick={handleReset} className="reset-btn">Reset</button>
        </div>
      </div>

      <div className="companies-container">
        <h2>Companies ({companies.length})</h2>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : companies.length === 0 ? (
          <div className="no-data">No companies found</div>
        ) : (
          <div className="companies-grid">
            {companies.map(company => (
              <div key={company._id} className="company-card">
                <h3>{company.name}</h3>
                <p><strong>Industry:</strong> {company.industry}</p>
                <p><strong>Location:</strong> {company.location}</p>
                <p><strong>Employees:</strong> {company.employeeCount}</p>
                <p><strong>Founded:</strong> {company.founded}</p>
                {company.revenue && <p><strong>Revenue:</strong> ${company.revenue}M</p>}
                {company.website && (
                  <p><strong>Website:</strong> 
                    <a href={`http://${company.website}`} target="_blank" rel="noopener noreferrer">
                      {company.website}
                    </a>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
