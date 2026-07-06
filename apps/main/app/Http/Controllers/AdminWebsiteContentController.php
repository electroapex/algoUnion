<?php

namespace App\Http\Controllers;

use App\Models\Faq;
use App\Models\Feature;
use App\Models\HeroBanner;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\TimelineEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class AdminWebsiteContentController extends Controller
{
    // ==========================================
    // HERO BANNERS
    // ==========================================

    public function getHeroBanners()
    {
        return response()->json(HeroBanner::orderBy('sort_order', 'asc')->get());
    }

    public function storeHeroBanner(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'nullable|string',
            'subtitle' => 'nullable|string',
            'cta_text' => 'nullable|string',
            'cta_link' => 'nullable|string',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->except('image');

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('banners', 'public');
            $data['image_url'] = '/storage/'.$path;
        }

        $banner = HeroBanner::create($data);

        return response()->json($banner);
    }

    public function updateHeroBanner(Request $request, $id)
    {
        $banner = HeroBanner::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title' => 'nullable|string',
            'subtitle' => 'nullable|string',
            'cta_text' => 'nullable|string',
            'cta_link' => 'nullable|string',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->except('image');

        if ($request->hasFile('image')) {
            if ($banner->image_url) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $banner->image_url));
            }
            $path = $request->file('image')->store('banners', 'public');
            $data['image_url'] = '/storage/'.$path;
        }

        $banner->update($data);

        return response()->json($banner);
    }

    public function deleteHeroBanner($id)
    {
        $banner = HeroBanner::findOrFail($id);
        if ($banner->image_url) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $banner->image_url));
        }
        $banner->delete();

        return response()->json(['success' => true]);
    }

    // ==========================================
    // TEAM MEMBERS
    // ==========================================

    public function getTeamMembers()
    {
        return response()->json(TeamMember::orderBy('sort_order', 'asc')->get());
    }

    public function storeTeamMember(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string',
            'role' => 'nullable|string',
            'bio' => 'nullable|string',
            'sort_order' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->except('image');

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('team', 'public');
            $data['image_url'] = '/storage/'.$path;
        }

        $member = TeamMember::create($data);

        return response()->json($member);
    }

    public function updateTeamMember(Request $request, $id)
    {
        $member = TeamMember::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name' => 'required|string',
            'role' => 'nullable|string',
            'bio' => 'nullable|string',
            'sort_order' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->except('image');

        if ($request->hasFile('image')) {
            if ($member->image_url) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $member->image_url));
            }
            $path = $request->file('image')->store('team', 'public');
            $data['image_url'] = '/storage/'.$path;
        }

        $member->update($data);

        return response()->json($member);
    }

    public function deleteTeamMember($id)
    {
        $member = TeamMember::findOrFail($id);
        if ($member->image_url) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $member->image_url));
        }
        $member->delete();

        return response()->json(['success' => true]);
    }

    // ==========================================
    // TIMELINE EVENTS
    // ==========================================

    public function getTimelineEvents()
    {
        return response()->json(TimelineEvent::orderBy('sort_order', 'asc')->get());
    }

    public function storeTimelineEvent(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'year' => 'required|string',
            'title' => 'required|string',
            'description' => 'nullable|string',
            'sort_order' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $event = TimelineEvent::create($request->all());

        return response()->json($event);
    }

    public function updateTimelineEvent(Request $request, $id)
    {
        $event = TimelineEvent::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'year' => 'required|string',
            'title' => 'required|string',
            'description' => 'nullable|string',
            'sort_order' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $event->update($request->all());

        return response()->json($event);
    }

    public function deleteTimelineEvent($id)
    {
        TimelineEvent::findOrFail($id)->delete();

        return response()->json(['success' => true]);
    }
    // ==========================================
    // TESTIMONIALS
    // ==========================================

    public function getTestimonials()
    {
        return response()->json(Testimonial::orderBy('sort_order', 'asc')->get());
    }

    public function storeTestimonial(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string',
            'role' => 'nullable|string',
            'quote' => 'required|string',
            'sort_order' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->except('image');
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('testimonials', 'public');
            $data['image_url'] = '/storage/'.$path;
        }

        return response()->json(Testimonial::create($data));
    }

    public function updateTestimonial(Request $request, $id)
    {
        $testimonial = Testimonial::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name' => 'required|string',
            'role' => 'nullable|string',
            'quote' => 'required|string',
            'sort_order' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->except('image');
        if ($request->hasFile('image')) {
            if ($testimonial->image_url) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $testimonial->image_url));
            }
            $path = $request->file('image')->store('testimonials', 'public');
            $data['image_url'] = '/storage/'.$path;
        }

        $testimonial->update($data);

        return response()->json($testimonial);
    }

    public function deleteTestimonial($id)
    {
        $testimonial = Testimonial::findOrFail($id);
        if ($testimonial->image_url) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $testimonial->image_url));
        }
        $testimonial->delete();

        return response()->json(['success' => true]);
    }

    // ==========================================
    // FAQS
    // ==========================================

    public function getFaqs()
    {
        return response()->json(Faq::orderBy('sort_order', 'asc')->get());
    }

    public function storeFaq(Request $request)
    {
        $data = $request->validate([
            'question' => 'required|string',
            'answer' => 'required|string',
            'sort_order' => 'integer',
        ]);

        return response()->json(Faq::create($data));
    }

    public function updateFaq(Request $request, $id)
    {
        $faq = Faq::findOrFail($id);
        $data = $request->validate([
            'question' => 'required|string',
            'answer' => 'required|string',
            'sort_order' => 'integer',
        ]);
        $faq->update($data);

        return response()->json($faq);
    }

    public function deleteFaq($id)
    {
        Faq::findOrFail($id)->delete();

        return response()->json(['success' => true]);
    }

    // ==========================================
    // FEATURES
    // ==========================================

    public function getFeatures()
    {
        return response()->json(Feature::orderBy('sort_order', 'asc')->get());
    }

    public function storeFeature(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string',
            'description' => 'required|string',
            'icon' => 'nullable|string',
            'sort_order' => 'integer',
        ]);

        return response()->json(Feature::create($data));
    }

    public function updateFeature(Request $request, $id)
    {
        $feature = Feature::findOrFail($id);
        $data = $request->validate([
            'title' => 'required|string',
            'description' => 'required|string',
            'icon' => 'nullable|string',
            'sort_order' => 'integer',
        ]);
        $feature->update($data);

        return response()->json($feature);
    }

    public function deleteFeature($id)
    {
        Feature::findOrFail($id)->delete();

        return response()->json(['success' => true]);
    }
}
