import ctypes as c
from ctypes.wintypes import DWORD, FILETIME, LPWSTR, BOOL
target='Codex.ReviewRoom.Online'
class Cred(c.Structure):
    _fields_=[('Flags',DWORD),('Type',DWORD),('TargetName',LPWSTR),('Comment',LPWSTR),
      ('LastWritten',FILETIME),('CredentialBlobSize',DWORD),('CredentialBlob',c.c_void_p),
      ('Persist',DWORD),('AttributeCount',DWORD),('Attributes',c.c_void_p),
      ('TargetAlias',LPWSTR),('UserName',LPWSTR)]
dll=c.WinDLL("advapi32",use_last_error=True)
def get(target=target):
    p=c.POINTER(Cred)()
    if not dll.CredReadW(c.c_wchar_p(target),1,0,c.byref(p)): raise RuntimeError('Review Room Online credential unavailable')
    try: return c.string_at(p.contents.CredentialBlob,p.contents.CredentialBlobSize).decode()
    finally: dll.CredFree(p)
