"use client"

import { useState } from "react"
import { User, Lock, Eye, EyeOff, Home } from 'lucide-react'
import { translations } from "@/lib/travel-i18n"
import Link from "next/link"

export default function AdminLogin({
  setIsLoggedIn,
}: {
  setIsLoggedIn: () => void
}) {
  const [loginData, setLoginData] = useState({ username: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const t = translations.ar

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (loginData.username === "admin" && loginData.password === "admin123") {
      setIsLoggedIn()
      setLoginData({ username: "", password: "" })
    } else {
      setError(t.admin.login.invalidCredentials)
    }
  }

  return (
    <div className="rtl min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center px-4">
      {/* Top Navigation */}
      <div className="absolute top-6 right-6">
        <Link href="/">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-200 rounded-lg hover:border-sky-500 hover:bg-sky-50 transition">
            <Home size={18} className="text-sky-600" />
            <span className="text-sm font-semibold text-gray-700">{t.nav.home}</span>
          </button>
        </Link>
      </div>

      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-sky-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <User className="text-white" size={40} />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
              {t.admin.login.title}
            </h2>
            <p className="text-gray-600 mt-2">{t.admin.login.subtitle}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <User size={16} className="text-sky-600" />
                {t.admin.login.username}
              </label>
              <input
                type="text"
                value={loginData.username}
                onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-sky-500 transition text-right"
                placeholder={t.admin.login.enterUsername}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Lock size={16} className="text-sky-600" />
                {t.admin.login.password}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-sky-500 transition pr-12 text-right"
                  placeholder={t.admin.login.enterPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm text-right">{error}</div>}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-semibold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl"
            >
              {t.admin.login.loginButton}
            </button>
          </form>

          <div className="mt-6 p-4 bg-gradient-to-r from-sky-50 to-blue-50 rounded-xl border border-sky-200">
            <p className="text-xs text-gray-700 text-right">
              <strong className="text-sky-700">{t.admin.login.demoCredentials}</strong>
              <br />
              {t.admin.login.username}: <span className="font-mono bg-white px-2 py-0.5 rounded">admin</span>
              <br />
              {t.admin.login.password}: <span className="font-mono bg-white px-2 py-0.5 rounded">admin123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
