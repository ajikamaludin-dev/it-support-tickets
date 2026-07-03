<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Models\Category;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::orderBy('name')->get();

        return response()->json(['data' => $categories]);
    }

    public function store(StoreCategoryRequest $request)
    {
        $category = Category::create($request->validated());

        return response()->json(['data' => $category, 'message' => 'Category created'], 201);
    }

    public function show(Category $category)
    {
        return response()->json(['data' => $category]);
    }

    public function update(UpdateCategoryRequest $request, Category $category)
    {
        $category->update($request->validated());

        return response()->json(['data' => $category, 'message' => 'Category updated']);
    }

    public function destroy(Category $category)
    {
        if ($category->tickets()->exists()) {
            return response()->json(['message' => 'Cannot delete category with tickets'], 409);
        }

        $category->delete();

        return response()->json(['message' => 'Category deleted']);
    }
}
