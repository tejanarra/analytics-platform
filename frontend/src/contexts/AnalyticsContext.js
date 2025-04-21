import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { useSite } from './SiteContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const WS_URL = process.env.REACT_APP_WEBSOCKET_URL || 'ws://localhost:5000';

// Create analytics context
const AnalyticsContext = createContext();

export const AnalyticsProvider = ({ children }) => {
  const { currentSite } = useSite();
  
  // Real-time stats
  const [realTimeStats, setRealTimeStats] = useState({
    activeVisitors: 0,
    activeSessions: 0,
    pageViews: 0,
    topPages: [],
    lastUpdated: null
  });
  
  // Daily stats
  const [dailyStats, setDailyStats] = useState([]);
  
  // Overview stats
  const [overviewStats, setOverviewStats] = useState(null);
  
  // Recent events
  const [recentEvents, setRecentEvents] = useState([]);
  
  // Date range for stats
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  
  // WebSocket connection
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  
  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!currentSite) return;
    
    // Close previous connection if exists
    if (socket) {
      socket.close();
    }
    
    // Create new WebSocket connection
    const ws = new WebSocket(`${WS_URL}?siteId=${currentSite.siteId}`);
    
    ws.onopen = () => {
      console.log('WebSocket connected');
      setConnected(true);
    };
    
    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setConnected(false);
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        // Handle different message types
        if (data.type === 'event') {
          // Add to recent events
          setRecentEvents(prev => {
            const newEvents = [data, ...prev];
            return newEvents.slice(0, 20); // Keep only the 20 most recent events
          });
          
          // Update real-time stats if included
          if (data.metrics) {
            setRealTimeStats(prev => ({
              ...prev,
              activeVisitors: data.metrics.activeVisitors,
              activeSessions: data.metrics.activeSessions,
              pageViews: data.metrics.pageViews || prev.pageViews,
              lastUpdated: data.timestamp
            }));
          }
        } else if (data.type === 'initial_data') {
          // Set initial real-time stats
          setRealTimeStats({
            activeVisitors: data.realtime.active_visitors || 0,
            activeSessions: data.realtime.active_sessions || 0,
            pageViews: data.realtime.pageViews || 0,
            topPages: data.topPages || [],
            lastUpdated: data.realtime.last_updated || new Date().toISOString()
          });
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };
    
    setSocket(ws);
    
    // Clean up WebSocket on unmount
    return () => {
      ws.close();
    };
  }, [currentSite]);

  // Fetch real-time stats
  const fetchRealTimeStats = useCallback(async () => {
    if (!currentSite) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`${API_URL}/sites/${currentSite._id}/realtime`);
      
      if (response.data.status === 'success') {
        const stats = response.data.data.stats;
        
        setRealTimeStats({
          activeVisitors: stats.activeVisitors,
          activeSessions: stats.activeSessions,
          pageViews: stats.pageViews,
          topPages: stats.topPages || [],
          lastUpdated: stats.lastUpdated
        });
      }
    } catch (err) {
      console.error('Error fetching real-time stats:', err);
      setError(err.response?.data?.message || 'Failed to fetch real-time statistics');
    } finally {
      setLoading(false);
    }
  }, [currentSite]);

  // Fetch daily stats
  const fetchDailyStats = useCallback(async () => {
    if (!currentSite) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
      
      const response = await axios.get(`${API_URL}/sites/${currentSite._id}/stats/daily?${params}`);
      
      if (response.data.status === 'success') {
        setDailyStats(response.data.data.stats);
      }
    } catch (err) {
      console.error('Error fetching daily stats:', err);
      setError(err.response?.data?.message || 'Failed to fetch daily statistics');
    } finally {
      setLoading(false);
    }
  }, [currentSite, dateRange]);

  // Fetch overview stats
  const fetchOverviewStats = useCallback(async (days = 30) => {
    if (!currentSite) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`${API_URL}/sites/${currentSite._id}/stats/overview?days=${days}`);
      
      if (response.data.status === 'success') {
        setOverviewStats(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching overview stats:', err);
      setError(err.response?.data?.message || 'Failed to fetch overview statistics');
    } finally {
      setLoading(false);
    }
  }, [currentSite]);

  // Fetch recent events
  const fetchRecentEvents = useCallback(async (limit = 20) => {
    if (!currentSite) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`${API_URL}/sites/${currentSite._id}/events?limit=${limit}`);
      
      if (response.data.status === 'success') {
        setRecentEvents(response.data.data.events);
      }
    } catch (err) {
      console.error('Error fetching recent events:', err);
      setError(err.response?.data?.message || 'Failed to fetch recent events');
    } finally {
      setLoading(false);
    }
  }, [currentSite]);

  // Generate daily stats for a specific day
  const generateDailyStats = useCallback(async (date) => {
    if (!currentSite) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const formattedDate = date ? new Date(date).toISOString().split('T')[0] : undefined;
      const params = new URLSearchParams(formattedDate ? { date: formattedDate } : {});
      
      const response = await axios.post(`${API_URL}/sites/${currentSite._id}/stats/generate?${params}`);
      
      if (response.data.status === 'success') {
        // Refresh daily stats after generation
        fetchDailyStats();
        return response.data.data.stats;
      }
    } catch (err) {
      console.error('Error generating daily stats:', err);
      setError(err.response?.data?.message || 'Failed to generate daily statistics');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentSite, fetchDailyStats]);

  // Update date range
  const updateDateRange = useCallback((startDate, endDate) => {
    setDateRange({
      startDate: startDate || dateRange.startDate,
      endDate: endDate || dateRange.endDate
    });
  }, [dateRange]);

  // Fetch initial data when site changes
  useEffect(() => {
    if (currentSite) {
      fetchRealTimeStats();
      fetchDailyStats();
      fetchOverviewStats();
      fetchRecentEvents();
    }
  }, [currentSite, fetchRealTimeStats, fetchDailyStats, fetchOverviewStats, fetchRecentEvents]);

  // Refetch daily stats when date range changes
  useEffect(() => {
    if (currentSite) {
      fetchDailyStats();
    }
  }, [dateRange, currentSite, fetchDailyStats]);

  // Clear any error message
  const clearError = () => {
    setError(null);
  };

  const value = {
    realTimeStats,
    dailyStats,
    overviewStats,
    recentEvents,
    dateRange,
    connected,
    loading,
    error,
    fetchRealTimeStats,
    fetchDailyStats,
    fetchOverviewStats,
    fetchRecentEvents,
    generateDailyStats,
    updateDateRange,
    clearError
  };

  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>;
};

// Custom hook to use analytics context
export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

export default AnalyticsContext;