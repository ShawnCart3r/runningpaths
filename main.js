  const SHEET_ID = '2PACX-1vTQtVUk6ul_VSOpBTR0Ys4RM_xh3HAqvVS6DauNJ4YnnB2qO5G3dA_0zBviqnFDyTc3MZgsLm9YwFqN';
        const CSV_URL = `https://docs.google.com/spreadsheets/d/e/${SHEET_ID}/pub?output=csv`;

        function parseCSV(csv) {
            const lines = csv.split('\n');
            const result = [];
            
            for (let line of lines) {
                if (!line.trim()) continue;
                
                const values = [];
                let current = '';
                let inQuotes = false;
                
                for (let i = 0; i < line.length; i++) {
                    const char = line[i];
                    
                    if (char === '"') {
                        inQuotes = !inQuotes;
                    } else if (char === ',' && !inQuotes) {
                        values.push(current.trim());
                        current = '';
                    } else {
                        current += char;
                    }
                }
                values.push(current.trim());
                result.push(values);
            }
            
            return result;
        }

        function createTable(data) {
            if (!data || data.length === 0) {
                return `
                    <div class="empty-state">
                        <h3>No data available</h3>
                        <p>Add some running paths to the spreadsheet to see them here!</p>
                    </div>
                `;
            }

            const headers = data[0];
            const rows = data.slice(1).filter(row => row.some(cell => cell));

            if (rows.length === 0) {
                return `
                    <div class="empty-state">
                        <h3>No running paths yet</h3>
                        <p>Click the button above to add some paths to the spreadsheet!</p>
                    </div>
                `;
            }

            let html = '<div class="table-container"><table><thead><tr>';
            
            headers.forEach(header => {
                html += `<th>${header || 'Column'}</th>`;
            });
            html += '</tr></thead><tbody>';

            rows.forEach(row => {
                html += '<tr>';
                headers.forEach((_, index) => {
                    const cell = row[index] || '';
                    html += `<td>${cell}</td>`;
                });
                html += '</tr>';
            });

            html += '</tbody></table></div>';
            return html;
        }

        async function loadData() {
            const content = document.getElementById('content');
            content.innerHTML = '<div class="loading">Loading running paths...</div>';

            try {
                const response = await fetch(CSV_URL);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const csvText = await response.text();
                const data = parseCSV(csvText);
                
                content.innerHTML = createTable(data);
            } catch (error) {
                console.error('Error loading data:', error);
                content.innerHTML = `
                    <div class="error">
                        <h3>⚠️ Unable to load data</h3>
                        <p>There was an error fetching the spreadsheet data.</p>
                        <p style="margin-top: 10px; font-size: 0.9rem;">Error: ${error.message}</p>
                        <button onclick="loadData()" style="margin-top: 15px; padding: 10px 20px; background: white; color: #ff3b30; border: none; border-radius: 5px; cursor: pointer; font-weight: 600;">Try Again</button>
                    </div>
                `;
            }
        }

        // Load data when page loads
        loadData();

        // Auto-refresh every 30 seconds
        setInterval(loadData, 30000);