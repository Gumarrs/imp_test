<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class Post extends Model
{
    use HasFactory;

    protected $table = 'webapp_post';
    public $timestamps = false; // karena tidak ada updated_at
    const CREATED_AT = 'created_at';

    protected $fillable = [
        'title',
        'content',
        'image',
        'author_id',
    ];

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
