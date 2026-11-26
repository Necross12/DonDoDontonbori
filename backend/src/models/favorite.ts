import mongoose, { Schema } from 'mongoose';

export interface IFavorite {
  userId: mongoose.Types.ObjectId;
  comicId: string; // mismo slug que Comic._id
  addedAt: Date;
}

const favoriteSchema = new Schema<IFavorite>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  comicId: { type: String, ref: 'Comic', required: true },
  addedAt: { type: Date, required: true, default: Date.now },
});

// Una sola entrada por usuario y cómic
favoriteSchema.index({ userId: 1, comicId: 1 }, { unique: true });
// Para saber a quién avisar cuando un cómic recibe un capítulo
favoriteSchema.index({ comicId: 1 });

export default mongoose.model<IFavorite>('Favorite', favoriteSchema);
