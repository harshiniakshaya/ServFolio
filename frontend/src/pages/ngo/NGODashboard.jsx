import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Users, Building2, PlusCircle, ArrowRight } from 'lucide-react';

export const NGODashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8 py-6">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-slate-900 p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold backdrop-blur-md mb-2">NGO Verified Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">NGO Command Center</h1>
          <p className="text-xs text-indigo-200 mt-1">Logged in as: {user?.email}</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/ngo/events"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-indigo-900 font-bold text-xs shadow hover:bg-indigo-50 transition"
          >
            <PlusCircle className="w-4 h-4" /> Create Event
          </Link>
          <Link
            to="/ngo/volunteers"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-500 transition"
          >
            <Users className="w-4 h-4" /> Volunteer Drive
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* NGO Event Posts Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">NGO Event Posts</h3>
              <p className="text-xs text-slate-500">Publish social welfare events, medical camps, & food drives</p>
            </div>
          </div>
          <Link
            to="/ngo/events"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700"
          >
            Manage NGO Events <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Volunteer Posts Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">Volunteer Recruitment Posts</h3>
              <p className="text-xs text-slate-500">Recruit skilled community volunteers with date, time & location</p>
            </div>
          </div>
          <Link
            to="/ngo/volunteers"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700"
          >
            Manage Volunteer Openings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
