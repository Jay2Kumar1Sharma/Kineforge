"""Stand-in for the "torchmcubes" package, which needs a C++/CUDA compiler. Written for Kineforge on top of scikit-image.

TripoSR (tsr/models/isosurface.py) calls marching_cubes(volume[i, j, k], level) and then reverses the columns of the vertices,
because torchmcubes gives x = last index, y = middle, z = first, in grid cells. This does the same. "Inside" is above the level,
and triangles face outward once TripoSR has put the columns back in i, j, k order.
"""
import numpy as np


def surface(vol, thresh):
    """numpy in, numpy out: vertices (N, 3) float32 in k, j, i order and triangles (M, 3) int64"""
    from skimage.measure import marching_cubes as mc
    vol = np.asarray(vol, dtype=np.float32)
    if vol.ndim != 3:
        raise ValueError("marching_cubes needs a 3D grid")
    if not (float(vol.min()) < thresh < float(vol.max())):  # nothing crosses the level: an empty mesh, as torchmcubes gives
        return np.zeros((0, 3), np.float32), np.zeros((0, 3), np.int64)
    v, f, _, _ = mc(vol, float(thresh), gradient_direction="ascent")  # measured: this is the setting that makes triangles face outward
    return np.ascontiguousarray(v[:, ::-1], dtype=np.float32), f.astype(np.int64)


def marching_cubes(vol, thresh):
    import torch
    v, f = surface(vol.detach().float().cpu().numpy(), float(thresh))
    return torch.from_numpy(v).to(vol.device), torch.from_numpy(f).to(vol.device)
