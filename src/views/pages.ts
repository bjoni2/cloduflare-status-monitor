export const homePage = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cloudflare Status Monitor - Get Notified</title>
    
    <!-- Open Graph / LinkedIn Preview -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://cloudflare-status-monitor.bjonimerkuri1.workers.dev/">
    <meta property="og:title" content="Cloudflare Status Monitor">
    <meta property="og:description" content="Get instant notifications about Cloudflare incidents and maintenance via Email, Slack, or Microsoft Teams. Free and easy to set up!">
    <meta property="og:image" content="https://www.cloudflare.com/img/cf-facebook-card.png">
    
    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Cloudflare Status Monitor">
    <meta name="twitter:description" content="Get instant notifications about Cloudflare incidents and maintenance via Email, Slack, or Microsoft Teams.">
    <meta name="twitter:image" content="https://www.cloudflare.com/img/cf-facebook-card.png">
    
    <!-- Standard Meta -->
    <meta name="description" content="Get instant notifications about Cloudflare incidents and maintenance via Email, Slack, or Microsoft Teams. Free and easy to set up!">
    <meta name="author" content="Cloudflare Status Monitor">
    <link rel="icon" href="https://www.cloudflare.com/favicon.ico" type="image/x-icon">
    
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }

        .container {
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            max-width: 700px;
            width: 100%;
            padding: 40px;
        }

        .header {
            text-align: center;
            margin-bottom: 30px;
        }

        .header .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            margin-bottom: 10px;
        }

        .header .logo svg {
            width: 40px;
            height: 40px;
        }

        .header h1 {
            color: #333;
            font-size: 26px;
        }

        .header p {
            color: #666;
            font-size: 16px;
            margin-top: 8px;
        }

        .tabs {
            display: flex;
            gap: 10px;
            margin-bottom: 30px;
            border-bottom: 2px solid #eee;
            flex-wrap: wrap;
        }

        .tab {
            flex: 1;
            min-width: 120px;
            padding: 12px;
            background: none;
            border: none;
            cursor: pointer;
            font-size: 14px;
            color: #666;
            transition: all 0.3s;
            border-bottom: 3px solid transparent;
        }

        .tab.active {
            color: #667eea;
            border-bottom-color: #667eea;
        }

        .tab-content {
            display: none;
        }

        .tab-content.active {
            display: block;
        }

        .form-group {
            margin-bottom: 20px;
        }

        label {
            display: block;
            margin-bottom: 8px;
            color: #333;
            font-weight: 500;
        }

        input[type="email"],
        input[type="url"],
        input[type="text"],
        input[type="number"] {
            width: 100%;
            padding: 12px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 16px;
            transition: border-color 0.3s;
        }

        input[type="email"]:focus,
        input[type="url"]:focus,
        input[type="text"]:focus,
        input[type="number"]:focus {
            outline: none;
            border-color: #667eea;
        }

        .checkbox-group {
            margin-bottom: 15px;
        }

        .checkbox-label {
            display: flex;
            align-items: center;
            padding: 10px;
            border-radius: 8px;
            cursor: pointer;
            transition: background 0.3s;
        }

        .checkbox-label:hover {
            background: #f5f5f5;
        }

        input[type="checkbox"],
        input[type="radio"] {
            margin-right: 10px;
            width: 18px;
            height: 18px;
            cursor: pointer;
        }

        .radio-group {
            margin-bottom: 20px;
        }

        .radio-label {
            display: flex;
            align-items: center;
            padding: 10px;
            margin-bottom: 8px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s;
        }

        .radio-label:hover {
            border-color: #667eea;
            background: #f9f9ff;
        }

        button {
            width: 100%;
            padding: 14px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
        }

        button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
        }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }

        button.secondary {
            background: #f5f5f5;
            color: #333;
        }

        button.secondary:hover {
            background: #e0e0e0;
            box-shadow: none;
        }

        button.slack-btn {
            background: #4A154B;
        }

        button.slack-btn:hover {
            background: #3d1140;
        }

        button.teams-btn {
            background: #5558AF;
        }

        button.teams-btn:hover {
            background: #464996;
        }

        .alert {
            padding: 12px 16px;
            border-radius: 8px;
            margin-bottom: 20px;
            display: none;
        }

        .alert.show {
            display: block;
        }

        .alert-success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }

        .alert-error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }

        .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #667eea;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .help-text {
            font-size: 14px;
            color: #999;
            margin-top: 5px;
        }

        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #999;
            font-size: 14px;
        }

        .footer a {
            color: #667eea;
            text-decoration: none;
        }

        .info-box {
            background: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 4px;
        }

        .info-box h3 {
            color: #1976d2;
            font-size: 16px;
            margin-bottom: 8px;
        }

        .info-box p {
            color: #0d47a1;
            font-size: 14px;
            line-height: 1.5;
            margin: 0;
        }

        .integration-card {
            border: 2px solid #e0e0e0;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 20px;
            transition: border-color 0.3s;
        }

        .integration-card:hover {
            border-color: #667eea;
        }

        .integration-header {
            display: flex;
            align-items: center;
            margin-bottom: 15px;
        }

        .integration-icon {
            width: 40px;
            height: 40px;
            margin-right: 12px;
        }

        .integration-title {
            font-size: 18px;
            font-weight: 600;
            color: #333;
        }

        .integration-subtitle {
            font-size: 13px;
            color: #666;
        }

        .collapsible {
            display: none;
            margin-top: 15px;
            padding-top: 15px;
            border-top: 1px solid #eee;
        }

        .collapsible.show {
            display: block;
        }

        .steps {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 15px;
        }

        .steps h4 {
            color: #333;
            font-size: 14px;
            margin-bottom: 10px;
        }

        .steps ol {
            margin: 0;
            padding-left: 20px;
            color: #666;
            font-size: 13px;
            line-height: 1.8;
        }

        .steps ol li {
            margin-bottom: 5px;
        }

        .steps a {
            color: #F6821F;
        }

        .input-with-btn {
            display: flex;
            gap: 10px;
        }

        .input-with-btn input {
            flex: 1;
        }

        .input-with-btn button {
            width: auto;
            padding: 12px 20px;
            white-space: nowrap;
        }

        .test-btn {
            background: #10b981;
        }

        .test-btn:hover {
            background: #059669;
        }

        .test-btn:disabled {
            background: #6c757d;
        }

        .danger-btn {
            background: #ef4444;
        }

        .danger-btn:hover {
            background: #dc2626;
        }

        /* Regions UI: make region checkboxes visually match other checkbox groups
           and remove the scroll box so it flows with the form layout. */
        .region-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            padding: 0;
            margin-top: 8px;
        }

        .region-label {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 10px 12px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
            font-size: 14px;
            background: transparent;
        }

        .region-label:hover {
            border-color: #667eea;
            background: #f9f9ff;
        }

        .region-label input {
            margin: 0;
            width: 18px;
            height: 18px;
        }

        .unsubscribe-section {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #eee;
        }

        .unsubscribe-section h3 {
            color: #333;
            margin-bottom: 15px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <svg viewBox="0 0 65 65" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M45.3346 44.0736H54.2831C54.4966 44.0736 54.6896 43.9491 54.7819 43.7561C55.8636 41.4556 56.4456 38.9311 56.4456 36.2591C56.4456 27.2696 49.1681 19.9921 40.1786 19.9921C37.2646 19.9921 34.5106 20.7571 32.0951 22.1116C31.2686 16.0006 26.0306 11.2891 19.6946 11.2891C12.7796 11.2891 7.17559 16.8931 7.17559 23.8081C7.17559 24.8081 7.28559 25.7831 7.49559 26.7221C7.51559 26.8161 7.49559 26.9141 7.44559 26.9931C7.39559 27.0731 7.31559 27.1281 7.22059 27.1481C4.88359 27.5971 2.87059 29.0021 1.64959 31.0071C0.428594 33.0121 0.128594 35.4181 0.820594 37.6601C1.84559 41.0301 5.05759 43.2851 8.58659 43.2851H12.3361" stroke="#F6821F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M19.5176 53.0386L28.5356 44.0736L37.5536 53.0386" stroke="#F6821F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M28.5352 44.0742V64.2882" stroke="#F6821F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <h1>Cloudflare Status Monitor</h1>
            </div>
            <p>Stay informed about Cloudflare service status</p>
        </div>

        <div class="tabs">
            <button class="tab active" onclick="switchTab('subscribe')">📧 Email</button>
            <button class="tab" onclick="switchTab('integrations')">🔗 Slack & Teams</button>
            <button class="tab" onclick="switchTab('unsubscribe')">🚫 Unsubscribe</button>
        </div>

        <div id="alert" class="alert"></div>

        <!-- Subscribe Tab -->
        <div id="subscribe-tab" class="tab-content active">
            <div class="info-box">
                <h3>📬 How It Works</h3>
                <p>Subscribe with your email to receive real-time notifications about Cloudflare incidents and maintenance. We check every 5 minutes and notify you instantly!</p>
            </div>

            <form id="subscribe-form">
                <div class="form-group">
                    <label for="subscribe-email">Email Address</label>
                    <input type="email" id="subscribe-email" name="email" required placeholder="your@email.com">
                </div>

                <div class="form-group">
                    <div class="section-title">Incident Notifications</div>
                    <div class="radio-group">
                        <label class="radio-label">
                            <input type="radio" name="incidents" value="all" checked>
                            <span>All incidents</span>
                        </label>
                        <label class="radio-label">
                            <input type="radio" name="incidents" value="critical">
                            <span>Critical & Major only</span>
                        </label>
                        <label class="radio-label">
                            <input type="radio" name="incidents" value="major">
                            <span>Major only</span>
                        </label>
                        <label class="radio-label">
                            <input type="radio" name="incidents" value="none">
                            <span>None</span>
                        </label>
                    </div>
                </div>

                <div class="form-group">
                    <div class="section-title">Maintenance Notifications</div>
                    <div class="checkbox-group">
                        <label class="checkbox-label">
                            <input type="checkbox" name="maintenance" value="true" checked>
                            <span>Active maintenance windows</span>
                        </label>
                        <label class="checkbox-label">
                            <input type="checkbox" name="upcoming_maintenance" value="true" checked>
                            <span>Upcoming scheduled maintenance</span>
                        </label>
                    </div>
                </div>

                <div class="form-group">
                    <div class="section-title">Regions to Watch (Optional)</div>
                    <p class="help-text">Leave all unchecked to receive alerts for all regions and services</p>
                    <div class="region-grid" id="email-regions">
                        <label class="region-label"><input type="checkbox" name="email_region" value="Europe"> Europe</label>
                        <label class="region-label"><input type="checkbox" name="email_region" value="North America"> North America</label>
                        <label class="region-label"><input type="checkbox" name="email_region" value="Asia"> Asia</label>
                        <label class="region-label"><input type="checkbox" name="email_region" value="Latin America & the Caribbean"> Latin America & Caribbean</label>
                        <label class="region-label"><input type="checkbox" name="email_region" value="Africa"> Africa</label>
                        <label class="region-label"><input type="checkbox" name="email_region" value="Oceania"> Oceania</label>
                        <label class="region-label"><input type="checkbox" name="email_region" value="Middle East"> Middle East</label>
                        <label class="region-label"><input type="checkbox" name="email_region" value="Cloudflare Sites and Services"> Cloudflare Services (API, Dashboard, Workers, CDN, etc.)</label>
                    </div>
                </div>

                <button type="submit" id="subscribe-btn">Subscribe to Email Notifications</button>
            </form>
        </div>

        <!-- Integrations Tab -->
        <div id="integrations-tab" class="tab-content">
            <div class="info-box">
                <h3>🔗 Team Integrations</h3>
                <p>Connect Slack or Microsoft Teams to receive notifications directly in your team channels. Free and easy to set up!</p>
            </div>

            <!-- Slack Integration -->
            <div class="integration-card">
                <div class="integration-header">
                    <svg class="integration-icon" viewBox="0 0 127 127" xmlns="http://www.w3.org/2000/svg">
                        <path d="M27.2 80c0 7.3-5.9 13.2-13.2 13.2S.8 87.3.8 80s5.9-13.2 13.2-13.2h13.2V80zm6.6 0c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2s-13.2-5.9-13.2-13.2V80z" fill="#E01E5A"/>
                        <path d="M47 27c-7.3 0-13.2-5.9-13.2-13.2S39.7.6 47 .6s13.2 5.9 13.2 13.2V27H47zm0 6.7c7.3 0 13.2 5.9 13.2 13.2s-5.9 13.2-13.2 13.2H14c-7.3 0-13.2-5.9-13.2-13.2S6.7 33.7 14 33.7h33z" fill="#36C5F0"/>
                        <path d="M99.9 46.9c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2-5.9 13.2-13.2 13.2H99.9V46.9zm-6.6 0c0 7.3-5.9 13.2-13.2 13.2s-13.2-5.9-13.2-13.2V14c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2v32.9z" fill="#2EB67D"/>
                        <path d="M80.1 99.8c7.3 0 13.2 5.9 13.2 13.2s-5.9 13.2-13.2 13.2-13.2-5.9-13.2-13.2V99.8h13.2zm0-6.6c-7.3 0-13.2-5.9-13.2-13.2s5.9-13.2 13.2-13.2h33c7.3 0 13.2 5.9 13.2 13.2s-5.9 13.2-13.2 13.2h-33z" fill="#ECB22E"/>
                    </svg>
                    <div>
                        <div class="integration-title">Slack</div>
                        <div class="integration-subtitle">Send notifications to any Slack channel</div>
                    </div>
                </div>
                <button class="secondary" onclick="toggleIntegration('slack')">Set Up Slack Integration</button>
                <div id="slack-setup" class="collapsible">
                    <div class="steps">
                        <h4>📋 Setup Instructions:</h4>
                        <ol>
                            <li>Go to <a href="https://api.slack.com/apps" target="_blank">api.slack.com/apps</a></li>
                            <li>Click <strong>"Create New App"</strong> → <strong>"From scratch"</strong></li>
                            <li>Name it "Cloudflare Status" and select your workspace</li>
                            <li>Go to <strong>"Incoming Webhooks"</strong> → Enable it</li>
                            <li>Click <strong>"Add New Webhook to Workspace"</strong></li>
                            <li>Select the channel and click <strong>"Allow"</strong></li>
                            <li>Copy the Webhook URL and paste it below</li>
                        </ol>
                    </div>
                    <form id="slack-form">
                        <div class="form-group">
                            <label>Slack Webhook URL</label>
                            <div class="input-with-btn">
                                <input type="url" id="slack-webhook" name="webhook_url" placeholder="https://hooks.slack.com/services/..." required>
                                <button type="button" class="test-btn" id="test-slack-btn" onclick="testWebhookUrl('slack')">Test</button>
                            </div>
                            <p class="help-text">Paste your URL and click Test to verify it works</p>
                        </div>
                        <div class="form-group">
                            <div class="section-title">Notification Types</div>
                            <div class="checkbox-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" name="slack_incident" value="incident" checked>
                                    <span>Incidents</span>
                                </label>
                                <label class="checkbox-label">
                                    <input type="checkbox" name="slack_maintenance" value="maintenance" checked>
                                    <span>Maintenance</span>
                                </label>
                            </div>
                        </div>
                        <div class="form-group">
                            <div class="section-title">Regions to Watch (Optional)</div>
                            <p class="help-text">Leave all unchecked to receive alerts for all regions and services</p>
                            <div class="region-grid" id="slack-regions">
                                <label class="region-label"><input type="checkbox" name="slack_region" value="Europe"> Europe</label>
                                <label class="region-label"><input type="checkbox" name="slack_region" value="North America"> North America</label>
                                <label class="region-label"><input type="checkbox" name="slack_region" value="Asia"> Asia</label>
                                <label class="region-label"><input type="checkbox" name="slack_region" value="Latin America & the Caribbean"> Latin America & Caribbean</label>
                                <label class="region-label"><input type="checkbox" name="slack_region" value="Africa"> Africa</label>
                                <label class="region-label"><input type="checkbox" name="slack_region" value="Oceania"> Oceania</label>
                                <label class="region-label"><input type="checkbox" name="slack_region" value="Middle East"> Middle East</label>
                                <label class="region-label"><input type="checkbox" name="slack_region" value="Cloudflare Sites and Services"> Cloudflare Services (API, Dashboard, Workers, CDN, etc.)</label>
                            </div>
                        </div>
                        <button type="submit" class="slack-btn" id="slack-btn">Connect Slack</button>
                    </form>
                </div>
            </div>

            <!-- Teams Integration -->
            <div class="integration-card">
                <div class="integration-header">
                    <svg class="integration-icon" viewBox="0 0 2228.833 2073.333" xmlns="http://www.w3.org/2000/svg">
                        <path fill="#5059C9" d="M1554.637 777.5h575.713c54.391 0 98.483 44.092 98.483 98.483v524.398c0 199.901-162.051 361.952-361.952 361.952h-1.711c-199.901.028-361.975-162-362.004-361.901V828.971c.001-28.427 23.045-51.471 51.471-51.471z"/>
                        <circle fill="#5059C9" cx="1943.75" cy="440.583" r="233.25"/>
                        <circle fill="#7B83EB" cx="1218.083" cy="336.917" r="336.917"/>
                        <path fill="#7B83EB" d="M1667.323 777.5H717.01c-53.743 1.33-96.257 45.931-95.01 99.676v598.105c-7.505 322.519 247.657 590.16 570.167 598.053 322.51-7.893 577.671-275.534 570.167-598.053V877.176c1.245-53.745-41.268-98.346-95.011-99.676z"/>
                        <path opacity=".1" d="M1244 777.5v838.145c-.258 38.435-23.549 72.964-59.09 87.598-11.316 4.787-23.478 7.254-35.765 7.257H667.613c-6.738-17.105-12.958-34.21-18.142-51.833-18.144-59.477-27.402-121.307-27.472-183.49V877.02c-1.246-53.659 41.198-98.19 94.855-99.52H1244z"/>
                        <path opacity=".2" d="M1192.167 777.5v889.978c.015 12.287-2.453 24.449-7.257 35.765-14.634 35.541-49.163 58.833-87.598 59.09H691.975c-8.812-17.105-17.105-34.21-24.362-51.833-7.257-17.623-12.958-34.21-18.142-51.833-18.144-59.476-27.402-121.307-27.472-183.49V877.02c-1.246-53.659 41.198-98.19 94.855-99.52h475.313z"/>
                        <path opacity=".2" d="M1192.167 777.5v786.312c-.395 52.223-42.632 94.46-94.855 94.855H649.472c-18.144-59.476-27.402-121.307-27.472-183.49V877.02c-1.246-53.659 41.198-98.19 94.855-99.52h475.312z"/>
                        <path opacity=".2" d="M1140.333 777.5v786.312c-.395 52.223-42.632 94.46-94.855 94.855H649.472c-18.144-59.476-27.402-121.307-27.472-183.49V877.02c-1.246-53.659 41.198-98.19 94.855-99.52h423.478z"/>
                        <linearGradient id="a" gradientUnits="userSpaceOnUse" x1="198.099" y1="1683.0726" x2="942.2344" y2="394.2607" gradientTransform="matrix(1 0 0 -1 0 2075.3333)">
                            <stop offset="0" stop-color="#5a62c3"/>
                            <stop offset=".5" stop-color="#4d55bd"/>
                            <stop offset="1" stop-color="#3940ab"/>
                        </linearGradient>
                        <path fill="url(#a)" d="M95.01 777.5h950.312c52.473 0 95.01 42.538 95.01 95.01v950.312c0 52.473-42.538 95.01-95.01 95.01H95.01c-52.473 0-95.01-42.538-95.01-95.01V872.51c0-52.472 42.538-95.01 95.01-95.01z"/>
                        <path fill="#FFF" d="M820.211 1100.422H630.241v517.297H509.211v-517.297H320.123v-103.38h500.088v103.38z"/>
                    </svg>
                    <div>
                        <div class="integration-title">Microsoft Teams</div>
                        <div class="integration-subtitle">Send notifications to any Teams channel</div>
                    </div>
                </div>
                <button class="secondary" onclick="toggleIntegration('teams')">Set Up Teams Integration</button>
                <div id="teams-setup" class="collapsible">
                    <div class="steps">
                        <h4>📋 Setup Instructions:</h4>
                        <ol>
                            <li>Open Microsoft Teams and go to the channel</li>
                            <li>Click the <strong>"..."</strong> menu next to the channel name</li>
                            <li>Select <strong>"Connectors"</strong> or <strong>"Workflows"</strong></li>
                            <li>Search for <strong>"Incoming Webhook"</strong> and click <strong>"Send webhook alerts to channel"</strong></li>
                            <li>Choose the Team and the Channel where you want to receive the notifications</li>
                            <li>Click <strong>"Save"</strong> and copy the webhook link</li>
                            <li>Paste the URL below</li>
                        </ol>
                    </div>
                    <form id="teams-form">
                        <div class="form-group">
                            <label>Teams Webhook URL</label>
                            <div class="input-with-btn">
                                <input type="url" id="teams-webhook" name="webhook_url" placeholder="https://outlook.office.com/webhook/..." required>
                                <button type="button" class="test-btn" id="test-teams-btn" onclick="testWebhookUrl('teams')">Test</button>
                            </div>
                            <p class="help-text">Paste your URL and click Test to verify it works</p>
                        </div>
                        <div class="form-group">
                            <div class="section-title">Notification Types</div>
                            <div class="checkbox-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" name="teams_incident" value="incident" checked>
                                    <span>Incidents</span>
                                </label>
                                <label class="checkbox-label">
                                    <input type="checkbox" name="teams_maintenance" value="maintenance" checked>
                                    <span>Maintenance</span>
                                </label>
                            </div>
                        </div>
                        <div class="form-group">
                            <div class="section-title">Regions to Watch (Optional)</div>
                            <p class="help-text">Leave all unchecked to receive alerts for all regions and services</p>
                            <div class="region-grid" id="teams-regions">
                                <label class="region-label"><input type="checkbox" name="teams_region" value="Europe"> Europe</label>
                                <label class="region-label"><input type="checkbox" name="teams_region" value="North America"> North America</label>
                                <label class="region-label"><input type="checkbox" name="teams_region" value="Asia"> Asia</label>
                                <label class="region-label"><input type="checkbox" name="teams_region" value="Latin America & the Caribbean"> Latin America & Caribbean</label>
                                <label class="region-label"><input type="checkbox" name="teams_region" value="Africa"> Africa</label>
                                <label class="region-label"><input type="checkbox" name="teams_region" value="Oceania"> Oceania</label>
                                <label class="region-label"><input type="checkbox" name="teams_region" value="Middle East"> Middle East</label>
                                <label class="region-label"><input type="checkbox" name="teams_region" value="Cloudflare Sites and Services"> Cloudflare Services (API, Dashboard, Workers, CDN, etc.)</label>
                            </div>
                        </div>
                        <button type="submit" class="teams-btn" id="teams-btn">Connect Teams</button>
                    </form>
                </div>
            </div>

        </div>

        <!-- Unsubscribe Tab -->
        <div id="unsubscribe-tab" class="tab-content">
            <div class="info-box">
                <h3>🚫 Unsubscribe from Notifications</h3>
                <p>Stop receiving notifications by entering your email or webhook URL below.</p>
            </div>

            <div class="form-group">
                <div class="section-title">Email Unsubscribe</div>
            </div>
            <form id="unsubscribe-form">
                <div class="form-group">
                    <label for="unsubscribe-email">Email Address</label>
                    <input type="email" id="unsubscribe-email" name="email" required placeholder="your@email.com">
                    <p class="help-text">Enter the email you want to unsubscribe</p>
                </div>

                <button type="submit" class="danger-btn" id="unsubscribe-btn">Unsubscribe Email</button>
            </form>

            <div class="unsubscribe-section">
                <div class="section-title">Slack / Teams Webhook Unsubscribe</div>
                <form id="webhook-unsubscribe-form">
                    <div class="form-group">
                        <label for="unsubscribe-webhook">Webhook URL</label>
                        <input type="url" id="unsubscribe-webhook" name="webhook_url" required placeholder="https://hooks.slack.com/... or https://outlook.office.com/webhook/...">
                        <p class="help-text">Paste the same webhook URL you used to subscribe</p>
                    </div>

                    <button type="submit" class="danger-btn" id="webhook-unsubscribe-btn">Unsubscribe Webhook</button>
                </form>
            </div>
        </div>

        <div class="footer">
            <p>Powered by Cloudflare Workers • <a href="https://www.cloudflarestatus.com" target="_blank">View Status Page</a></p>
        </div>
    </div>

    <script>
        const API_BASE = window.location.origin;

        function switchTab(tab) {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            event.target.classList.add('active');
            document.getElementById(tab + '-tab').classList.add('active');
            hideAlert();
        }

        function toggleIntegration(type) {
            const setup = document.getElementById(type + '-setup');
            setup.classList.toggle('show');
        }

        function showAlert(message, type) {
            const alert = document.getElementById('alert');
            alert.className = 'alert alert-' + type + ' show';
            alert.innerHTML = message;
            setTimeout(() => hideAlert(), 8000);
        }

        function hideAlert() {
            document.getElementById('alert').classList.remove('show');
        }

        // Test webhook URL directly (before registering)
        async function testWebhookUrl(type) {
            const input = document.getElementById(type + '-webhook');
            const btn = document.getElementById('test-' + type + '-btn');
            const webhookUrl = input.value;

            if (!webhookUrl) {
                showAlert('❌ Please enter a webhook URL first', 'error');
                return;
            }

            btn.disabled = true;
            btn.textContent = 'Testing...';

            try {
                const response = await fetch(API_BASE + '/api/webhooks/test-url', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        webhook_url: webhookUrl,
                        service_type: type
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    showAlert('✅ ' + data.message, 'success');
                } else {
                    showAlert('❌ ' + (data.error || 'Test failed. Check your webhook URL.'), 'error');
                }
            } catch (error) {
                showAlert('❌ Network error. Please try again.', 'error');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Test';
            }
        }

        // Email Subscribe form
        document.getElementById('subscribe-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('subscribe-btn');
            btn.disabled = true;
            btn.textContent = 'Subscribing...';

            const formData = new FormData(e.target);
            const email = formData.get('email');
            const incidents = formData.get('incidents');
            const maintenance = formData.get('maintenance') === 'true';
            const upcoming_maintenance = formData.get('upcoming_maintenance') === 'true';
            
            // Get selected regions
            const components = Array.from(e.target.querySelectorAll('[name="email_region"]:checked')).map(cb => cb.value);

            try {
                const response = await fetch(API_BASE + '/api/subscribe', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email,
                        notification_preferences: {
                            incidents,
                            maintenance,
                            upcoming_maintenance,
                            components
                        }
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    showAlert('✅ ' + data.message, 'success');
                    e.target.reset();
                } else {
                    showAlert('❌ ' + (data.error || 'Subscription failed'), 'error');
                }
            } catch (error) {
                showAlert('❌ Network error. Please try again.', 'error');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Subscribe to Email Notifications';
            }
        });

        // Slack form
        document.getElementById('slack-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('slack-btn');
            btn.disabled = true;
            btn.textContent = 'Connecting...';

            const webhookUrl = document.getElementById('slack-webhook').value;
            const notificationTypes = [];
            if (e.target.querySelector('[name="slack_incident"]').checked) notificationTypes.push('incident');
            if (e.target.querySelector('[name="slack_maintenance"]').checked) notificationTypes.push('maintenance');
            
            // Get selected regions
            const components = Array.from(e.target.querySelectorAll('[name="slack_region"]:checked')).map(cb => cb.value);

            try {
                const response = await fetch(API_BASE + '/api/webhooks/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        webhook_url: webhookUrl,
                        service_type: 'slack',
                        notification_types: notificationTypes,
                        components: components
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    showAlert('✅ Slack connected successfully! You will now receive Cloudflare status notifications.', 'success');
                    e.target.reset();
                    document.getElementById('slack-setup').classList.remove('show');
                } else {
                    showAlert('❌ ' + (data.error || 'Failed to connect Slack'), 'error');
                }
            } catch (error) {
                showAlert('❌ Network error. Please try again.', 'error');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Connect Slack';
            }
        });

        // Teams form
        document.getElementById('teams-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('teams-btn');
            btn.disabled = true;
            btn.textContent = 'Connecting...';

            const webhookUrl = document.getElementById('teams-webhook').value;
            const notificationTypes = [];
            if (e.target.querySelector('[name="teams_incident"]').checked) notificationTypes.push('incident');
            if (e.target.querySelector('[name="teams_maintenance"]').checked) notificationTypes.push('maintenance');
            
            // Get selected regions
            const components = Array.from(e.target.querySelectorAll('[name="teams_region"]:checked')).map(cb => cb.value);

            try {
                const response = await fetch(API_BASE + '/api/webhooks/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        webhook_url: webhookUrl,
                        service_type: 'teams',
                        notification_types: notificationTypes,
                        components: components
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    showAlert('✅ Teams connected successfully! You will now receive Cloudflare status notifications.', 'success');
                    e.target.reset();
                    document.getElementById('teams-setup').classList.remove('show');
                } else {
                    showAlert('❌ ' + (data.error || 'Failed to connect Teams'), 'error');
                }
            } catch (error) {
                showAlert('❌ Network error. Please try again.', 'error');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Connect Teams';
            }
        });

        // Unsubscribe form
        document.getElementById('unsubscribe-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('unsubscribe-btn');
            btn.disabled = true;
            btn.textContent = 'Unsubscribing...';

            const formData = new FormData(e.target);
            const email = formData.get('email');

            try {
                const response = await fetch(API_BASE + '/api/subscribe/cancel', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });

                const data = await response.json();

                if (response.ok) {
                    showAlert('✅ Successfully unsubscribed from email notifications!', 'success');
                    e.target.reset();
                } else {
                    showAlert('❌ ' + (data.error || 'Unsubscribe failed'), 'error');
                }
            } catch (error) {
                showAlert('❌ Network error. Please try again.', 'error');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Unsubscribe Email';
            }
        });

        // Webhook Unsubscribe form
        document.getElementById('webhook-unsubscribe-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('webhook-unsubscribe-btn');
            btn.disabled = true;
            btn.textContent = 'Unsubscribing...';

            const webhookUrl = document.getElementById('unsubscribe-webhook').value;

            try {
                const response = await fetch(API_BASE + '/api/webhooks/unsubscribe', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ webhook_url: webhookUrl })
                });

                const data = await response.json();

                if (response.ok) {
                    showAlert('✅ Successfully unsubscribed webhook! You will no longer receive notifications.', 'success');
                    e.target.reset();
                } else {
                    showAlert('❌ ' + (data.error || 'Webhook unsubscribe failed. Make sure you entered the correct URL.'), 'error');
                }
            } catch (error) {
                showAlert('❌ Network error. Please try again.', 'error');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Unsubscribe Webhook';
            }
        });
    </script>
</body>
</html>`;

export const verifiedPage = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email Verification - Cloudflare Status Monitor</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }

        .container {
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            max-width: 500px;
            width: 100%;
            padding: 60px 40px;
            text-align: center;
        }

        .icon {
            font-size: 80px;
            margin-bottom: 20px;
        }

        .icon.success {
            color: #10b981;
        }

        .icon.error {
            color: #ef4444;
        }

        h1 {
            color: #333;
            font-size: 28px;
            margin-bottom: 15px;
        }

        p {
            color: #666;
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 30px;
        }

        .note {
            font-size: 14px;
            color: #888;
            margin-bottom: 20px;
        }

        .button {
            display: inline-block;
            padding: 14px 32px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            transition: transform 0.2s, box-shadow 0.2s;
        }

        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
        }

        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #999;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div id="content"></div>
    </div>

    <script>
        const urlParams = new URLSearchParams(window.location.search);
        const success = urlParams.get('success');
        const content = document.getElementById('content');

        if (success === 'true') {
            content.innerHTML = \`
                <div class="icon success">✅</div>
                <h1>Email Verified!</h1>
                <p>Your email has been successfully verified. You will now receive notifications about Cloudflare status updates based on your preferences.</p>
                <p class="note">📬 Check your inbox - we've sent you a welcome email with the current Cloudflare status!</p>
                <a href="/" class="button">Return to Home</a>
                <div class="footer">
                    <p>Cloudflare Status Monitor</p>
                </div>
            \`;
        } else {
            content.innerHTML = \`
                <div class="icon error">❌</div>
                <h1>Verification Failed</h1>
                <p>We couldn't verify your email. The verification link may have expired or is invalid. Please try subscribing again.</p>
                <a href="/" class="button">Try Again</a>
                <div class="footer">
                    <p>Cloudflare Status Monitor</p>
                </div>
            \`;
        }
    </script>
</body>
</html>`;
