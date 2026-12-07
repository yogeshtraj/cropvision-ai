import { useState } from 'react';
import { Link } from 'react-router-dom';
import demoCases from '../data/demoCases.json';

const features = {
    N: ['Nitrogen', ''],
    P: ['Phosphorus', ''],
    K: ['Potassium', ''],
    temperature: ['Temperature', ' °C'],
    humidity: ['Humidity', '%'],
    ph: ['Soil pH', ''],
    rainfall: ['Rainfall', ' mm'],
};

function Demo() {
    const [selectedId, setSelectedId] = useState(demoCases[0].id);
    const [shownId, setShownId] = useState(null);
    const selected = demoCases.find(example => example.id === selectedId);
    const result = shownId === selectedId ? selected : null;

    function selectExample(event) {
        setSelectedId(event.target.value);
        setShownId(null);
    }

    return (
        <div className="min-h-screen bg-brand-cream px-4 pt-32 pb-16">
            <div className="mx-auto max-w-3xl space-y-8">
                <header>
                    <p className="mb-2 text-sm font-bold uppercase tracking-widest text-brand-green">CropVision AI · Public demo</p>
                    <h1 className="mb-3 text-4xl font-black tracking-tight text-brand-dark">What crop fits this field?</h1>
                    <p className="text-brand-dark">Pick a sample field, see what the model recommended, and find out which inputs influenced its choice. No account needed.</p>
                </header>

                <section className="space-y-5 rounded-3xl border border-brand-green/15 bg-white p-6 shadow-sm" aria-labelledby="example-heading">
                    <h2 id="example-heading" className="text-xl font-bold text-brand-dark">1. Pick a sample field</h2>
                    <label htmlFor="demo-field" className="block text-sm font-bold text-brand-dark">Field conditions</label>
                    <select
                        id="demo-field"
                        value={selectedId}
                        onChange={selectExample}
                        className="w-full rounded-xl border border-brand-olive bg-white p-3 text-brand-dark"
                    >
                        {demoCases.map(example => <option key={example.id} value={example.id}>{example.label}</option>)}
                    </select>
                    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {Object.entries(selected.inputs).map(([feature, value]) => (
                            <div key={feature} className="rounded-xl bg-brand-cream p-3">
                                <dt className="text-sm text-brand-dark">{features[feature][0]}</dt>
                                <dd className="text-lg font-bold text-brand-dark">{value}{features[feature][1]}</dd>
                            </div>
                        ))}
                    </dl>
                    <button type="button" onClick={() => setShownId(selectedId)} className="btn-primary rounded-xl px-5 py-3 font-bold">
                        Show recommendation
                    </button>
                </section>

                <div aria-live="polite" aria-atomic="true">
                    {result && (
                        <section className="space-y-4 rounded-3xl border border-brand-green/15 bg-white p-6 shadow-sm" aria-labelledby="result-heading">
                            <h2 id="result-heading" className="text-xl font-bold text-brand-dark">2. Recommendation: <span className="capitalize text-brand-green">{result.crop}</span></h2>
                            <p className="text-brand-dark">The three strongest influences on this prediction, ranked by size:</p>
                            <ol className="space-y-2">
                                {result.factors.map(({ feature, impact }) => (
                                    <li key={feature} className="rounded-xl bg-brand-cream px-4 py-3 text-brand-dark">
                                        <strong>{features[feature][0]}:</strong>{' '}
                                        {impact > 0 ? 'pushed the model toward' : impact < 0 ? 'pushed the model away from' : 'had little measured influence on'}{' '}
                                        <span className="capitalize">{result.crop}</span>
                                        {' '}(SHAP {impact > 0 ? '+' : ''}{impact.toFixed(4)})
                                    </li>
                                ))}
                            </ol>
                            <p className="text-sm text-brand-dark">SHAP scores explain the model’s choice for this example. They aren’t probabilities or proof that a change in field conditions will change the harvest.</p>
                        </section>
                    )}
                </div>

                <aside className="text-sm text-brand-dark">
                    <p><strong>What this demo shows:</strong> These are saved outputs from the project’s model on synthetic field inputs. No live prediction, location access, or weather lookup runs here. Don’t use the sample results as planting advice.</p>
                    <Link to="/login" className="mt-3 inline-block font-bold text-brand-green underline underline-offset-4">Sign in to analyze your own field</Link>
                </aside>
            </div>
        </div>
    );
}

export default Demo;
