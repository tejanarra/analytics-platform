import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create site context
const SiteContext = createContext();

export const SiteProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [sites, setSites] = useState([]);
  const [currentSite, setCurrentSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user's sites
  useEffect(() => {
    const fetchSites = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/sites`);
        
        if (response.data.status === 'success') {
          setSites(response.data.data.sites);
          
          // Set current site to the first one or from localStorage
          const savedSiteId = localStorage.getItem('currentSiteId');
          if (savedSiteId && response.data.data.sites.some(site => site._id === savedSiteId)) {
            setCurrentSite(response.data.data.sites.find(site => site._id === savedSiteId));
          } else if (response.data.data.sites.length > 0) {
            setCurrentSite(response.data.data.sites[0]);
            localStorage.setItem('currentSiteId', response.data.data.sites[0]._id);
          }
        }
      } catch (err) {
        console.error('Error fetching sites:', err);
        setError(err.response?.data?.message || 'Failed to fetch sites');
      } finally {
        setLoading(false);
      }
    };

    fetchSites();
  }, [currentUser]);

  // Create a new site
  const createSite = async (siteData) => {
    try {
      setError(null);
      const response = await axios.post(`${API_URL}/sites`, siteData);
      
      if (response.data.status === 'success') {
        const newSite = response.data.data.site;
        setSites([...sites, newSite]);
        
        // Set as current site if it's the first one
        if (sites.length === 0 || !currentSite) {
          setCurrentSite(newSite);
          localStorage.setItem('currentSiteId', newSite._id);
        }
        
        return newSite;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create site');
      throw err;
    }
  };

  // Update a site
  const updateSite = async (siteId, siteData) => {
    try {
      setError(null);
      const response = await axios.patch(`${API_URL}/sites/${siteId}`, siteData);
      
      if (response.data.status === 'success') {
        const updatedSite = response.data.data.site;
        
        // Update sites array
        setSites(sites.map(site => 
          site._id === siteId ? updatedSite : site
        ));
        
        // Update current site if it's the one being updated
        if (currentSite && currentSite._id === siteId) {
          setCurrentSite(updatedSite);
        }
        
        return updatedSite;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update site');
      throw err;
    }
  };

  // Delete a site
  const deleteSite = async (siteId) => {
    try {
      setError(null);
      const response = await axios.delete(`${API_URL}/sites/${siteId}`);
      
      if (response.status === 204) {
        // Remove from sites array
        const updatedSites = sites.filter(site => site._id !== siteId);
        setSites(updatedSites);
        
        // Update current site if it's the one being deleted
        if (currentSite && currentSite._id === siteId) {
          if (updatedSites.length > 0) {
            setCurrentSite(updatedSites[0]);
            localStorage.setItem('currentSiteId', updatedSites[0]._id);
          } else {
            setCurrentSite(null);
            localStorage.removeItem('currentSiteId');
          }
        }
        
        return true;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete site');
      throw err;
    }
  };

  // Get tracking code for a site
  const getTrackingCode = async (siteId) => {
    try {
      setError(null);
      const response = await axios.get(`${API_URL}/sites/${siteId}/tracking-code`);
      
      if (response.data.status === 'success') {
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get tracking code');
      throw err;
    }
  };

  // Switch current site
  const switchSite = (siteId) => {
    const site = sites.find(s => s._id === siteId);
    if (site) {
      setCurrentSite(site);
      localStorage.setItem('currentSiteId', site._id);
      return true;
    }
    return false;
  };

  // Clear any error message
  const clearError = () => {
    setError(null);
  };

  const value = {
    sites,
    currentSite,
    loading,
    error,
    createSite,
    updateSite,
    deleteSite,
    getTrackingCode,
    switchSite,
    clearError
  };

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
};

// Custom hook to use site context
export const useSite = () => {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
};

export default SiteContext;