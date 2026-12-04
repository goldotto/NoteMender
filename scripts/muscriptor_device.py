"""Probe and select the actual PyTorch device used by MuScriptor."""
import importlib.metadata as metadata
import json
import sys

import torch


def available(backend):
    if backend == 'cpu':
        return True
    if backend == 'mps':
        return torch.backends.mps.is_available()
    if backend in ('cuda', 'rocm'):
        return bool(torch.version.hip) == (backend == 'rocm') and torch.cuda.is_available()
    return False


def torch_device(backend):
    return 'cuda' if backend == 'rocm' else backend


def qualify(backend):
    if not available(backend):
        return False
    try:
        device = torch_device(backend)
        value = torch.ones((2, 2), device=device)
        return (value @ value).cpu().tolist() == [[2.0, 2.0], [2.0, 2.0]]
    except (RuntimeError, NotImplementedError):
        return False


def probe(backend):
    assert metadata.version('muscriptor') == '0.3.0'
    import muscriptor  # noqa: F401
    cuda = available('cuda')
    return {
        'ready': True, 'torchVersion': torch.__version__, 'cuda': cuda,
        'bf16': cuda and torch.cuda.is_bf16_supported(including_emulation=False),
        'backendReady': qualify(backend), 'hipVersion': torch.version.hip,
        'deviceName': torch.cuda.get_device_name(0) if backend in ('cuda', 'rocm') and available(backend) else None,
    }


if __name__ == '__main__':
    print(json.dumps(probe(sys.argv[1])), flush=True)
