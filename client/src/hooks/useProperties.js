// hooks/useProperties.js - Custom hook for fetching and filtering properties
import { useState, useEffect, useCallback } from 'react';
import { getProperties } from '../utils/api';

const useProperties = (initialFilters = {}) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState(initialFilters);

  const fetchProperties = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProperties({ ...filters, ...params, page });
      setProperties(res.data.properties || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({});
    setPage(1);
  };

  return { properties, loading, error, total, page, pages, setPage, filters, updateFilters, clearFilters, refetch: fetchProperties };
};

export default useProperties;
