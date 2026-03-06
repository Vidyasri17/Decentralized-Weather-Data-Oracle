import React, { useEffect, useState } from 'react';
import { gql } from '@apollo/client';

const GET_WEATHER_REPORTS = gql`
  query GetWeatherReports {
    weatherReports(first: 10, orderBy: timestamp, orderDirection: desc) {
      id
      city
      temperature
      description
      timestamp
      requester
    }
  }
`;

function WeatherReportsList({ client }) {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorVar, setErrorVar] = useState(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const { data } = await client.query({ query: GET_WEATHER_REPORTS, fetchPolicy: 'network-only' });
                setReports(data.weatherReports);
            } catch (err) {
                setErrorVar(err.message);
            } finally {
                setLoading(false);
            }
        };

        // Auto-refresh every 10 seconds
        fetchReports();
        const interval = setInterval(fetchReports, 10000);
        return () => clearInterval(interval);
    }, [client]);

    if (loading) return <p>Loading historical reports from subgraph...</p>;
    if (errorVar) return <p style={{ color: 'red' }}>Error fetching reports: {errorVar}</p>;

    return (
        <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h2>Historical Weather Reports</h2>
            {reports.length === 0 ? (
                <p>No reports found.</p>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr>
                            <th style={{ borderBottom: '2px solid #ccc', padding: '8px' }}>City</th>
                            <th style={{ borderBottom: '2px solid #ccc', padding: '8px' }}>Temp</th>
                            <th style={{ borderBottom: '2px solid #ccc', padding: '8px' }}>Description</th>
                            <th style={{ borderBottom: '2px solid #ccc', padding: '8px' }}>Date</th>
                            <th style={{ borderBottom: '2px solid #ccc', padding: '8px' }}>Requester</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reports.map((report) => (
                            <tr key={report.id}>
                                <td style={{ borderBottom: '1px solid #eee', padding: '8px' }}>{report.city}</td>
                                <td style={{ borderBottom: '1px solid #eee', padding: '8px' }}>{report.temperature}</td>
                                <td style={{ borderBottom: '1px solid #eee', padding: '8px' }}>{report.description}</td>
                                <td style={{ borderBottom: '1px solid #eee', padding: '8px' }}>
                                    {new Date(parseInt(report.timestamp) * 1000).toLocaleString()}
                                </td>
                                <td style={{ borderBottom: '1px solid #eee', padding: '8px' }}>
                                    {report.requester.substring(0, 8)}...
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default WeatherReportsList;
