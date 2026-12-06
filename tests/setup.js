// ===================================
// Vitest Global Setup
// Website tĩnh — không còn Supabase nên không cần mock backend
// ===================================
import { beforeEach } from 'vitest';

// Xóa storage trước mỗi test
beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
});
