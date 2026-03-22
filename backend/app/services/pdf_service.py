from weasyprint import HTML
from ..schemas.scan import FairnessResult
import os
import matplotlib.pyplot as plt
import base64
import io

def generate_pdf_report(scan_id: str, result: FairnessResult) -> str:
    # Chart
    groups = [m.group for m in result.groupMetrics]
    rates = [m.selectionRate for m in result.groupMetrics]
    fig, ax = plt.subplots(figsize=(10, 6))
    bars = ax.bar(groups, rates, color=['blue', 'orange'])
    ax.set_ylabel('Selection Rate')
    ax.set_title('Fairness by Group')
    plt.xticks(rotation=45)
    plt.tight_layout()
    
    buf = io.BytesIO()
    fig.savefig(buf, format='png')
    buf.seek(0)
    chart_b64 = base64.b64encode(buf.read()).decode('utf-8')
    
    html_template = '''
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .risk-high { color: red; }
            .risk-medium { color: orange; }
            .risk-low { color: green; }
            img { max-width: 100%; height: auto; }
        </style>
    </head>
    <body>
        <h1>FairScan Report - {scan_id}</h1>
        <h2>Risk Level: <span class="risk-{risk_level}">{risk_level} ({bias_score:.1f})</span></h2>
        <p><strong>Verdict:</strong> {verdict}</p>
        
        <h3>Metrics Table</h3>
        <table>
            <tr><th>Metric</th><th>Value</th><th>Threshold</th><th>Passed</th></tr>
            {metrics_rows}
        </table>
        
        <h3>Group Breakdown</h3>
        <img src="data:image/png;base64,{chart_b64}" alt="Group Selection Rates">
        
        <h3>Suggestions</h3>
        <ul>{suggestions}</ul>
        
        <p>Generated for Digital India compliance | {date}</p>
    </body>
    </html>
    '''.format(
        scan_id=scan_id,
        risk_level=result.riskLevel,
        bias_score=result.biasScore,
        verdict=result.verdict,
        chart_b64=chart_b64,
        date=datetime.now().strftime('%Y-%m-%d'),
        metrics_rows=''.join(f'<tr><td>{m.name}</td><td>{m.value:.3f}</td><td>{m.threshold}</td><td style="color: {"green" if m.passed else "red"}">{m.passed}</td></tr>' for m in result.metrics),
        suggestions=''.join(f'<li>{s}</li>' for s in result.suggestions)
    )
    
    html = HTML(string=html_template)
    pdf_path = f'../static/{scan_id}_report.pdf'
    html.write_pdf(pdf_path)
    
    return pdf_path

