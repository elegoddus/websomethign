"use client";

import React, { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function SandboxPage() {
  const { t } = useI18n();
  const [inputValue, setInputValue] = useState("");

  return (
    <div style={{ minHeight: '100vh', padding: '2rem' }}>
      
      {/* Back to Home Button (Not part of sandbox standard) */}
      <div style={{ marginBottom: '2rem' }}>
        <Link href="/" className="inline-flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Về trang chủ
        </Link>
      </div>

      {/* --- BẮT ĐẦU VÙNG SANDBOX --- */}
      {/* Ghi chú: Các thẻ dưới đây tuân thủ 100% THEME_BLUEPRINT.md */}
      
      <nav className="elegoddus-nav" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--border)', marginBottom: '2rem' }}>
        <div className="logo" style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>Elegoddus Lab</div>
        <div className="links" style={{ display: 'flex', gap: '1rem' }}>
          <a href="#" className="elegoddus-text">Trang chủ</a>
          <a href="#" className="elegoddus-text">Tính năng</a>
        </div>
      </nav>

      <main className="elegoddus-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 className="elegoddus-title" style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          Thử nghiệm. Sáng tạo. Phá vỡ.
        </h1>
        <p className="elegoddus-text" style={{ fontSize: '1.125rem', opacity: 0.8, marginBottom: '3rem' }}>
          Đây là trang Sandbox. Mọi thành phần HTML ở đây đều là dạng thô (barebone). 
          Giao diện hiện tại hoàn toàn phụ thuộc vào CSS của Theme đang chọn.
        </p>
        
        <div className="elegoddus-card glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h2 className="elegoddus-title" style={{ fontSize: '1.5rem', margin: 0 }}>
            Thông tin thẻ (Card)
          </h2>
          <p className="elegoddus-text" style={{ margin: 0, opacity: 0.7 }}>
            Đây là một khối nội dung mẫu để test form nhập liệu và nút bấm.
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label className="elegoddus-text" style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>
              Nhập thông tin thử nghiệm
            </label>
            <input 
              type="text" 
              className="elegoddus-input glass" 
              placeholder="Ví dụ: Hello World..." 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              style={{ padding: '0.75rem', width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button className="elegoddus-btn glass" style={{ padding: '0.75rem 1.5rem', cursor: 'pointer' }}>
              Hủy bỏ
            </button>
            <button className="elegoddus-btn elegoddus-btn-primary glass bg-blue-500 text-white" style={{ padding: '0.75rem 1.5rem', cursor: 'pointer', border: 'none' }}>
              Xác nhận
            </button>
          </div>
        </div>
      </main>
      
      {/* --- KẾT THÚC VÙNG SANDBOX --- */}

    </div>
  );
}
