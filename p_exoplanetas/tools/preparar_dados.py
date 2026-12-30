"""Extrai o recorte de trânsito da curva WASP-18 do TESS/SPOC."""
import argparse
import hashlib
import json
from pathlib import Path

from astropy.io import fits
import numpy as np

TIC = 100100827
PERIOD = 0.9414526
EPOCH_BJD = 2458375.169883
FILE = "tess2018234235059-s0002-0000000100100827-0121-s_lc.fits"
SOURCE = "https://mast.stsci.edu/api/v0.1/Download/file?uri=mast:TESS/product/" + FILE


def baseline(hours, flux):
    pre = (hours <= -1.45) & (hours >= -3.5)
    post = (hours >= 1.45) & (hours <= 3.5)
    if pre.sum() < 20 or post.sum() < 20:
        return None
    anchors = pre | post
    for _ in range(3):
        coefficients = np.polyfit(hours[anchors], flux[anchors], 1)
        residual = flux - np.polyval(coefficients, hours)
        center = np.median(residual[anchors])
        sigma = 1.4826 * np.median(np.abs(residual[anchors] - center))
        if sigma == 0:
            break
        kept = anchors & (np.abs(residual - center) < 4 * sigma)
        if (kept & pre).sum() < 20 or (kept & post).sum() < 20:
            break
        anchors = kept
    return np.polyval(np.polyfit(hours[anchors], flux[anchors], 1), hours)


def prepare(path):
    with fits.open(path) as hdus:
        header = hdus[1].header
        if int(hdus[0].header["TICID"]) != TIC or hdus[0].header["SECTOR"] != 2:
            raise ValueError("Use a curva TESS/SPOC do setor 2 para TIC 100100827.")
        zero = header["BJDREFI"] + header["BJDREFF"]
        light_curve = hdus[1].data
        time = light_curve["TIME"].astype(float)
        flux = light_curve["PDCSAP_FLUX"].astype(float)
        accepted = (light_curve["QUALITY"] == 0) & np.isfinite(time) & np.isfinite(flux) & (flux > 0)
    time = time[accepted]
    flux = flux[accepted]
    relative = time - (EPOCH_BJD - zero)
    epochs = np.rint(relative / PERIOD).astype(int)
    hours = (relative - epochs * PERIOD) * 24
    records = []
    for epoch in np.unique(epochs):
        window = (epochs == epoch) & (np.abs(hours) <= 3.5)
        x, y = hours[window], flux[window]
        continuum = baseline(x, y)
        if continuum is None or np.any(continuum <= 0) or np.count_nonzero(np.abs(x) < 1) < 30:
            continue
        for hour, normalized in zip(x[np.abs(x) <= 3], (y / continuum)[np.abs(x) <= 3]):
            records.append([round(float(hour), 6), round(float(normalized), 8), int(epoch)])

    if not records:
        raise ValueError("Nenhuma janela de trânsito com cobertura suficiente.")
    return {
        "source": SOURCE, "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        "tic": TIC, "sector": 2, "periodDays": PERIOD, "epochBjd": EPOCH_BJD,
        "acceptedCadences": int(accepted.sum()), "inputCadences": len(accepted),
        "points": sorted(records),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fits", type=Path)
    parser.add_argument("--output", type=Path, default=Path("data/wasp-18-b.json"))
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    dataset = prepare(args.fits)
    args.output.write_text(json.dumps(dataset, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(dataset['points'])} medidas em {len({p[2] for p in dataset['points']})} janelas de trânsito.")
