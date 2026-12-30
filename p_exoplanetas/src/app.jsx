import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  REFERENCIA, LIMITES, JANELA, binPoints, durationHours, fitTransit, rmsPpm, transitFlux,
} from './transito.mjs';
import { drawPlot } from './grafico.mjs';

const number = (value, digits = 0) => new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: digits, maximumFractionDigits: digits,
}).format(value);

function Plot({ label, className, options }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const redraw = () => drawPlot(canvas, options);
    redraw();
    const size = new ResizeObserver(redraw);
    size.observe(canvas);
    return () => size.disconnect();
  }, [options]);
  return <canvas className={className} ref={ref} role="img" aria-label={label} />;
}

function Parameter({ name, label, value, digits, description, onChange }) {
  const [min, max] = LIMITES[name];
  return (
    <div className="parameter">
      <div className="parameter-header">
        <label htmlFor={name}>{label}</label>
        <output htmlFor={name}>{number(value, digits)}</output>
      </div>
      <input id={name} type="range" min={min} max={max} step={1 / 10 ** digits}
        value={value} onChange={event => onChange(Number(event.target.value))}
        aria-describedby={name + '-description'} aria-valuetext={number(value, digits)} />
      <p id={name + '-description'}>{description}</p>
    </div>
  );
}

function saveCsv(bins, parameters) {
  const rows = bins.map(({ hour, flux, count }) => {
    const model = transitFlux(hour, parameters);
    return [hour.toFixed(6), flux.toFixed(8), model.toFixed(8), ((flux - model) * 1e6).toFixed(2), count].join(',');
  });
  const csv = ['hora_relativa,fluxo_normalizado,modelo,residuo_ppm,n_medidas', ...rows].join('\r\n') + '\r\n';
  const href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = href;
  link.download = 'wasp-18-b-validacao.csv';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function Observatory({ dataset }) {
  const { points } = dataset;
  const data = useMemo(() => {
    const training = points.filter(point => point[2] % 2 === 0);
    const heldOut = points.filter(point => point[2] % 2 !== 0);
    const validation = binPoints(heldOut);
    return {
      all: binPoints(points).map(bin => [bin.hour, 100 * bin.flux]),
      fitted: fitTransit(binPoints(training)),
      validation,
      flatRms: rmsPpm(validation, () => 1),
      trainingCount: new Set(training.map(point => point[2])).size,
      validationCount: new Set(heldOut.map(point => point[2])).size,
    };
  }, [points]);
  const [parameters, setParameters] = useState(data.fitted);
  const [showPoints, setShowPoints] = useState(true);

  useLayoutEffect(() => {
    if (window.location.hash === '#metodo') document.getElementById('metodo').scrollIntoView();
  }, []);

  const result = useMemo(() => {
    const model = hour => transitFlux(hour, parameters);
    const residuals = data.validation.map(bin => [bin.hour, 1e6 * (bin.flux - model(bin.hour))]);
    const maxResidual = Math.max(...residuals.map(([, value]) => Math.abs(value)));
    const bound = Math.max(400, 200 * Math.ceil(maxResidual / 200));
    const bottom = Math.min(98.5, Math.floor(200 * model(0)) / 2);
    return {
      depth: 100 * (1 - model(0)),
      duration: durationHours(parameters),
      rms: rmsPpm(data.validation, model),
      line: Array.from({ length: 361 }, (_, i) => {
        const hour = -JANELA + 2 * JANELA * i / 360;
        return [hour, 100 * model(hour)];
      }),
      fluxTicks: Array.from({ length: Math.round((100.5 - bottom) * 2) + 1 }, (_, i) => bottom + i / 2),
      residuals,
      residualTicks: [-bound, -bound / 2, 0, bound / 2, bound],
    };
  }, [data, parameters]);

  function edit(field, value) {
    setParameters(previous => ({ ...previous, [field]: value }));
  }

  return (
    <>
      <div className="analysis-grid">
        <section className="chart-panel" aria-labelledby="flux-title">
          <div className="chart-top">
            <div>
              <h2 id="flux-title">Curva de luz</h2>
              <p className="panel-subtitle">Fluxo normalizado (%)</p>
            </div>
            <ul className="chart-key" aria-label="Legenda">
              {showPoints && <li><i className="key-data" /> Medidas</li>}
              <li><i className="key-mean" /> Médias de 5 min</li>
              <li><i className="key-model" /> Modelo</li>
            </ul>
          </div>
          <Plot className="flux-plot" label="Fluxo normalizado observado e previsto ao longo de seis horas, com a queda de brilho centrada no trânsito."
            options={{ bins: data.all, raw: showPoints ? points : [], line: result.line, yTicks: result.fluxTicks, decimals: 1 }} />
          <div className="residual-top">
            <h3>Resíduos (ppm)</h3>
            <p className="panel-subtitle">Observação menos modelo · {data.validationCount} trânsitos reservados</p>
          </div>
          <Plot className="residual-plot" label="Resíduos médios em partes por milhão, só para os trânsitos reservados para validação."
            options={{ bins: result.residuals, raw: [], line: [], yTicks: result.residualTicks, decimals: 0, xCaption: true }} />
          <div className="chart-actions">
            <label className="points-toggle"><input type="checkbox" checked={showPoints}
              onChange={event => setShowPoints(event.target.checked)} /> Medidas individuais</label>
            <button type="button" className="button" onClick={() => saveCsv(data.validation, parameters)}>Baixar resíduos (CSV)</button>
          </div>
        </section>

        <aside className="model-panel" aria-labelledby="model-title">
          <h2 id="model-title">Modelo de trânsito</h2>
          <p className="panel-subtitle">Mude a geometria e confira como os resíduos respondem.</p>
          <Parameter name="radius" label="Razão de raios Rₚ/R★" value={parameters.radius} digits={5}
            description="Tamanho do planeta em relação à estrela." onChange={value => edit('radius', value)} />
          <Parameter name="impact" label="Parâmetro de impacto b" value={parameters.impact} digits={3}
            description="Distância ao centro da estrela, em raios estelares." onChange={value => edit('impact', value)} />
          <div className="model-actions">
            <button type="button" className="button button-primary" onClick={() => setParameters(data.fitted)}>Restaurar ajuste</button>
            <button type="button" className="button" onClick={() => setParameters(REFERENCIA)}>Testar referência</button>
          </div>
          <dl className="model-results">
            <div><dt>Queda de fluxo no centro</dt><dd>{number(result.depth, 3)}%</dd></div>
            <div><dt>Duração total do trânsito</dt><dd>{number(result.duration, 2)} h</dd></div>
            <div><dt>RMS na validação</dt><dd id="validation-rms">{number(result.rms)} ppm</dd></div>
          </dl>
          <p className="baseline-note">Com fluxo constante, o RMS é de {number(data.flatRms)} ppm no mesmo conjunto.</p>
        </aside>
      </div>

      <section className="method-section" id="metodo" aria-labelledby="method-title">
        <div className="method-copy">
          <h2 id="method-title">Dos dados ao ajuste</h2>
          <p>Usei a fotometria PDCSAP do TESS. Descartei cadências com sinalização de qualidade e normalizei cada janela pela tendência linear do fluxo antes e depois do trânsito. O período e a época publicados alinham os trânsitos no gráfico.</p>
          <p>Ajustei dois parâmetros em {data.trainingCount} janelas de épocas pares e reservei {data.validationCount} janelas de épocas ímpares para medir o erro. O modelo usa uma órbita circular, a escala orbital publicada e escurecimento quadrático do limbo estelar.</p>
          <p>O estudo publicado faz um ajuste mais amplo com dois setores e inclui variações do fluxo ao longo da órbita. A comparação aqui usa o mesmo sistema e registra a diferença entre os parâmetros.</p>
          <ul className="source-list">
            <li><a href={dataset.source}>Curva FITS original no MAST <span aria-hidden="true">↗</span></a></li>
            <li><a href="https://doi.org/10.3847/1538-3881/ab0f96">Shporer et al. (2019), Tabela 2 <span aria-hidden="true">↗</span></a></li>
          </ul>
        </div>
        <div className="comparison">
          <table>
            <caption>Ajuste e valores publicados</caption>
            <thead><tr><th scope="col">Parâmetro</th><th scope="col">Ajustado</th><th scope="col">Publicado</th></tr></thead>
            <tbody>
              <tr><th scope="row">Razão de raios</th><td>{number(data.fitted.radius, 5)}</td><td>{number(REFERENCIA.radius, 5)}</td></tr>
              <tr><th scope="row">Impacto b</th><td>{number(data.fitted.impact, 3)}</td><td>{number(REFERENCIA.impact, 3)}</td></tr>
            </tbody>
          </table>
          <p>{number(points.length)} medidas nas janelas de trânsito. Os pontos azuis representam médias em intervalos de cinco minutos depois de alinhar os trânsitos.</p>
        </div>
      </section>
    </>
  );
}

const mount = document.getElementById('app');
const dataUrl = new URL('./data/wasp-18-b.json', import.meta.url);
fetch(dataUrl)
  .then(response => {
    if (!response.ok) throw new Error('Não foi possível buscar a curva de luz.');
    return response.json();
  })
  .then(dataset => createRoot(mount).render(<Observatory dataset={dataset} />))
  .catch(() => {
    document.getElementById('loading').hidden = true;
    document.getElementById('load-error').hidden = false;
  });
