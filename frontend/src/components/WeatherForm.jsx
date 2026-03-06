import React, { useState } from 'react';

function WeatherForm({ contract, account }) {
    const [city, setCity] = useState('');
    const [status, setStatus] = useState('');

    const handleRequest = async (e) => {
        e.preventDefault();
        if (!city) return;

        try {
            setStatus(`Sending request for ${city}...`);
            // Calling the smart contract function
            const tx = await contract.requestWeather(city, { value: 0 }); // pass correct ETH/LINK value if needed

            setStatus(`Transaction pending... Hash: ${tx.hash}`);
            await tx.wait();

            setStatus(`Successfully requested weather for ${city}! Check reports shortly.`);
            setCity('');
        } catch (err) {
            console.error(err);
            setStatus(`Error: ${err.reason || err.message}`);
        }
    };

    return (
        <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h2>Request New Weather Data</h2>
            <form onSubmit={handleRequest} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Enter city (e.g. London)"
                    style={{ padding: '8px', fontSize: '16px' }}
                />
                <button type="submit" style={{ padding: '8px 16px', fontSize: '16px', cursor: 'pointer' }}>
                    Fetch
                </button>
            </form>
            {status && <p style={{ marginTop: '10px' }}>{status}</p>}
        </div>
    );
}

export default WeatherForm;
