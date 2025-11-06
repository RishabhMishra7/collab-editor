const mongoose = require('mongoose');
const PermissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['owner', 'editor', 'viewer'], default: 'editor' }
}, { _id: false });
const DocumentSchema = new mongoose.Schema({
  title: { type: String, default: 'Untitled Document', trim: true },
  content: { type: String, default: '' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  permissions: { type: [PermissionSchema], default: [] },
  version: { type: Number, default: 1 },
  isPublic: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
DocumentSchema.pre('save', function(next){
  this.updatedAt = Date.now();
  next();
});
DocumentSchema.methods.getRoleFor = function(userId){
  if (!userId) return null;
  if (String(this.owner) === String(userId)) return 'owner';
  const p = (this.permissions || []).find(pp => String(pp.user) === String(userId));
  return p ? p.role : null;
};
module.exports = mongoose.model('Document', DocumentSchema);
